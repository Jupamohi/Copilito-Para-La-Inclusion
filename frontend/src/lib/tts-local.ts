import type { EstadoVoz } from './tts';

async function cargarVoz() {
  const [{ default: motor }, { default: configuracion }, { default: voz }] = await Promise.all([
    import('mespeak'),
    import('mespeak/src/mespeak_config.json'),
    import('mespeak/voices/es-la.json'),
  ]);
  motor.loadConfig(configuracion);
  motor.loadVoice(voz);
  return motor;
}

let vozIncluida: ReturnType<typeof cargarVoz> | undefined;
type SesionNeuronal = Awaited<ReturnType<typeof cargarVozNeuronal>>;
let vozNeuronal: Promise<SesionNeuronal> | undefined;

async function cargarVozNeuronal() {
  const { TtsSession } = await import('@mintplex-labs/piper-tts-web');
  return TtsSession.create({
    voiceId: 'es_MX-claude-high',
    wasmPaths: {
      ...TtsSession.WASM_LOCATIONS,
      onnxWasm: 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/',
    },
  });
}

async function sintetizar(texto: string, cancelada: () => boolean) {
  vozNeuronal ??= cargarVozNeuronal().catch(error => {
    vozNeuronal = undefined;
    throw error;
  });
  let espera: number | undefined;
  try {
    const sesion = await Promise.race([
      vozNeuronal,
      new Promise<never>((_, reject) => {
        espera = window.setTimeout(() => reject(new Error('Carga de voz demorada')), 35_000);
      }),
    ]);
    if (cancelada()) return null;
    const wav = await sesion.predict(texto);
    if (wav.size <= 44) throw new Error('Audio neuronal vacío');
    return wav.arrayBuffer();
  } catch {
    if (cancelada()) return null;
    vozIncluida ??= cargarVoz().catch(error => {
      vozIncluida = undefined;
      throw error;
    });
    const motor = await vozIncluida;
    return cancelada() ? null : motor.speak(texto, { voice: 'es-la', rawdata: true });
  } finally {
    window.clearTimeout(espera);
  }
}

export function hablarConVozIncluida(texto: string, actualizar: (estado: EstadoVoz) => void) {
  if (typeof window.AudioContext !== 'function') {
    actualizar('noDisponible');
    return;
  }

  let contexto: AudioContext;
  try {
    // Abrir el contexto durante el clic conserva el permiso de reproducción.
    contexto = new window.AudioContext();
  } catch {
    actualizar('noDisponible');
    return;
  }

  let fuente: AudioBufferSourceNode | undefined;
  let cerrada = false;

  function cerrar(estado?: EstadoVoz) {
    if (cerrada) return;
    cerrada = true;
    if (fuente) {
      fuente.onended = null;
      if (estado !== 'terminada') fuente.stop();
      fuente.disconnect();
    }
    void contexto.close().catch(() => undefined);
    if (estado) actualizar(estado);
  }

  actualizar('preparando');
  void Promise.all([contexto.resume(), sintetizar(texto, () => cerrada)]).then(async ([, wav]) => {
    if (cerrada) return;
    if (!wav?.byteLength) throw new Error('Audio vacío');
    const audio = await contexto.decodeAudioData(wav);
    if (cerrada) return;
    const pista = contexto.createBufferSource();
    pista.buffer = audio;
    pista.connect(contexto.destination);
    pista.onended = () => cerrar('terminada');
    pista.start();
    fuente = pista;
    actualizar('reproduciendo');
  }).catch(() => cerrar('error'));

  return () => cerrar();
}
