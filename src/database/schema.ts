/**
 * Database Schema Documentation
 *
 * Database: SQLite (better-sqlite3)
 * Location: ./nova-data/nova.db
 *
 * --- TABLES ---
 *
 * workspaces
 *   id            TEXT PRIMARY KEY (UUID)
 *   name          TEXT NOT NULL
 *   path          TEXT NOT NULL
 *   lastOpened    TEXT (ISO datetime)
 *   createdAt     TEXT DEFAULT datetime('now')
 *   updatedAt     TEXT DEFAULT datetime('now')
 *
 * files
 *   id            TEXT PRIMARY KEY (UUID)
 *   workspaceId   TEXT -> workspaces(id) ON DELETE CASCADE
 *   path          TEXT NOT NULL
 *   name          TEXT NOT NULL
 *   extension     TEXT
 *   size          INTEGER DEFAULT 0
 *   isDirectory   INTEGER DEFAULT 0
 *   lastModified  TEXT
 *
 * tabs
 *   id            TEXT PRIMARY KEY (UUID)
 *   workspaceId   TEXT -> workspaces(id) ON DELETE CASCADE
 *   filePath      TEXT
 *   fileName      TEXT
 *   isDirty       INTEGER DEFAULT 0
 *   scrollPosition INTEGER DEFAULT 0
 *   cursorPosition TEXT (JSON)
 *   pinned        INTEGER DEFAULT 0
 *   lastActive    TEXT DEFAULT datetime('now')
 *
 * terminals
 *   id            TEXT PRIMARY KEY (UUID)
 *   name          TEXT DEFAULT 'Terminal'
 *   shell         TEXT
 *   cwd           TEXT
 *   theme         TEXT (JSON)
 *   createdAt     TEXT DEFAULT datetime('now')
 *
 * ai_providers
 *   id            TEXT PRIMARY KEY (UUID)
 *   name          TEXT NOT NULL
 *   provider      TEXT NOT NULL (openrouter|openai|anthropic|...)
 *   apiKey        TEXT (encrypted at rest)
 *   model         TEXT
 *   temperature   REAL DEFAULT 0.7
 *   maxTokens     INTEGER DEFAULT 4096
 *   isActive      INTEGER DEFAULT 0
 *   isDefault     INTEGER DEFAULT 0
 *   createdAt     TEXT DEFAULT datetime('now')
 *
 * ai_conversations
 *   id            TEXT PRIMARY KEY (UUID)
 *   title         TEXT
 *   providerId    TEXT -> ai_providers(id) ON DELETE SET NULL
 *   model         TEXT
 *   tokensUsed    INTEGER DEFAULT 0
 *   createdAt     TEXT DEFAULT datetime('now')
 *   updatedAt     TEXT DEFAULT datetime('now')
 *
 * ai_messages
 *   id              TEXT PRIMARY KEY (UUID)
 *   conversationId  TEXT NOT NULL -> ai_conversations(id) ON DELETE CASCADE
 *   role            TEXT NOT NULL (user|assistant|system|tool)
 *   content         TEXT NOT NULL
 *   tokens          INTEGER DEFAULT 0
 *   metadata        TEXT (JSON)
 *   createdAt       TEXT DEFAULT datetime('now')
 *
 * extensions
 *   id            TEXT PRIMARY KEY
 *   name          TEXT NOT NULL
 *   version       TEXT
 *   publisher     TEXT
 *   description   TEXT
 *   isEnabled     INTEGER DEFAULT 1
 *   isBuiltin     INTEGER DEFAULT 0
 *   path          TEXT
 *   installedAt   TEXT DEFAULT datetime('now')
 *
 * debug_configs
 *   id            TEXT PRIMARY KEY (UUID)
 *   name          TEXT NOT NULL
 *   type          TEXT NOT NULL (node|python|cpp|custom)
 *   request       TEXT DEFAULT 'launch' (launch|attach)
 *   program       TEXT
 *   args          TEXT (JSON array)
 *   cwd           TEXT
 *   env           TEXT (JSON object)
 *   config        TEXT (JSON)
 *   workspaceId   TEXT -> workspaces(id)
 *   createdAt     TEXT DEFAULT datetime('now')
 *
 * breakpoints
 *   id            TEXT PRIMARY KEY (UUID)
 *   filePath      TEXT NOT NULL
 *   line          INTEGER NOT NULL
 *   condition     TEXT
 *   enabled       INTEGER DEFAULT 1
 *   hitCount      INTEGER DEFAULT 0
 *   workspaceId   TEXT -> workspaces(id)
 *   createdAt     TEXT DEFAULT datetime('now')
 *
 * keybindings
 *   id            TEXT PRIMARY KEY (UUID)
 *   command       TEXT NOT NULL
 *   keys          TEXT NOT NULL
 *   when          TEXT (context condition)
 *   context       TEXT
 *   createdAt     TEXT DEFAULT datetime('now')
 *
 * snippets
 *   id            TEXT PRIMARY KEY (UUID)
 *   name          TEXT NOT NULL
 *   prefix        TEXT
 *   body          TEXT NOT NULL
 *   description   TEXT
 *   scope         TEXT
 *   language      TEXT
 *   createdAt     TEXT DEFAULT datetime('now')
 *
 * themes
 *   id            TEXT PRIMARY KEY
 *   name          TEXT NOT NULL
 *   type          TEXT DEFAULT 'dark' (dark|light)
 *   colors        TEXT (JSON)
 *   tokenColors   TEXT (JSON)
 *   isBuiltin     INTEGER DEFAULT 0
 *   isActive      INTEGER DEFAULT 0
 *   createdAt     TEXT DEFAULT datetime('now')
 *
 * settings
 *   key           TEXT PRIMARY KEY
 *   value         TEXT NOT NULL (JSON)
 *   updatedAt     TEXT DEFAULT datetime('now')
 */

export const SCHEMA_VERSION = 1;
