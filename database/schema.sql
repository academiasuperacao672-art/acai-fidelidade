-- =========================================================
-- PRP - Programa de Fidelidade Digital para Comercio de Acai
-- Script de criacao do banco de dados (PostgreSQL)
-- =========================================================

CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    tipo VARCHAR(10) NOT NULL DEFAULT 'cliente' CHECK (tipo IN ('admin', 'cliente')),
    pontos INTEGER NOT NULL DEFAULT 0,
    ativo BOOLEAN NOT NULL DEFAULT true,
    criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS produtos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    valor NUMERIC(10,2) NOT NULL,
    pontos_gerados INTEGER NOT NULL,
    ativo BOOLEAN NOT NULL DEFAULT true,
    criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS compras (
    id SERIAL PRIMARY KEY,
    id_usuario INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    valor_total NUMERIC(10,2) NOT NULL,
    pontos_gerados INTEGER NOT NULL,
    data TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cupons (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    descricao VARCHAR(255),
    pontos_necessarios INTEGER NOT NULL,
    validade DATE,
    ativo BOOLEAN NOT NULL DEFAULT true,
    criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS resgates (
    id SERIAL PRIMARY KEY,
    id_usuario INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    id_cupom INTEGER NOT NULL REFERENCES cupons(id) ON DELETE CASCADE,
    pontos_utilizados INTEGER NOT NULL,
    data TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_compras_usuario ON compras(id_usuario);
CREATE INDEX IF NOT EXISTS idx_resgates_usuario ON resgates(id_usuario);
CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);
