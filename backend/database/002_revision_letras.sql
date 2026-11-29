BEGIN;
CREATE TABLE IF NOT EXISTS revision_letra (
    id uuid PRIMARY KEY,
    id_participante uuid NOT NULL REFERENCES participante,
    id_version integer NOT NULL REFERENCES version_modelo,
    predicha text NOT NULL,
    confirmada text NOT NULL,
    vector real[] NOT NULL CHECK (cardinality(vector)=126),
    permiso text NOT NULL CHECK (permiso='entrenamiento-v1'),
    creada timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON revision_letra TO lsc_app;
COMMIT;
