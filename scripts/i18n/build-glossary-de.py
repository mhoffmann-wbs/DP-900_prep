"""Builds src/content/i18n/de/glossary.json from Opus's rulings (RULINGS below) and the
verifier evidence in translation/de/evidence/. Re-run after changing a ruling.
Sources are copied from the evidence files, never typed by hand."""
import json, glob, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
EV = os.path.join(ROOT, 'translation/de/evidence')
TODAY = '2026-12-09'
TBX_URL = 'Microsoft Terminology Collection, GERMAN.tbx (download.microsoft.com, retrieved 2026-12-09)'

evidence = {}
for f in glob.glob(os.path.join(EV, '*.json')):
    if f.endswith('tbx-lookup.json'): continue
    for e in json.load(open(f, encoding='utf-8')):
        evidence[e['en']] = e
tbx = {o['en']: o['tbx'] for o in json.load(open(os.path.join(EV, 'tbx-lookup.json'), encoding='utf-8'))}

# One row per glossary entry. c = candidate label in the evidence; m = words a source quote must
# contain to be cited; s = status; r = rule (official | keep-en | both); d = decision (internal).
# rule 'both' means: always write "German (English)", in items too, because German sources disagree
# or the German word is ambiguous.
R = []
def e(id, c, en, de, kind, r, s, article=None, m=None, avoid=(), variants=(), note='', d='', concerns=()):
    R.append(dict(id=id, c=c, en=en, de=de, kind=kind, rule=r, status=s, article=article, m=m or de,
                  avoid=list(avoid), variants=list(variants), note=note, decision=d, concerns=list(concerns)))

# ---------- products ----------
P = 'Azure SQL Database'
e('azure-sql-database', P, P, 'Azure SQL-Datenbank', 'product', 'official', 'verified', 'die',
  avoid=['Azure SQL Datenbank', 'Azure-SQL-Datenbank'], note='Microsoft translates this product name. Note the hyphen.')
e('azure-sql-managed-instance', 'Azure SQL Managed Instance', 'Azure SQL Managed Instance', 'Azure SQL Managed Instance', 'product', 'keep-en', 'verified', 'die',
  variants=['verwaltete Instanz'], note='Product name stays English; "verwaltete Instanz" is the generic term.', concerns=['products-a-8'])
e('sql-server-on-azure-vms', 'SQL Server on Azure Virtual Machines', 'SQL Server on Azure Virtual Machines', 'SQL Server auf virtuellen Azure-Computern', 'product', 'official', 'verified', 'der',
  m='virtuellen Azure-Computern', variants=['SQL Server auf Azure-VMs'], avoid=['SQL Server auf Azure virtuellen Computern'],
  note='Wording from the German study guide; training modules also say "SQL Server auf Azure-VMs".',
  d='Study guide (rank 1) wins over module VM forms; the short form is allowed as a variant.', concerns=['products-a-1'])
for en, id in [('Azure Database for PostgreSQL', 'azure-database-for-postgresql'), ('Azure Database for MySQL', 'azure-database-for-mysql')]:
    e(id, en, en, en, 'product', 'keep-en', 'verified', 'der' if 'Postgre' in en else None,
      avoid=['Azure-Datenbank für ' + en.split()[-1]], variants=[en + ' – Flexibler Server'],
      d='English form dominant; translated forms are machine-translation slips.', concerns=['products-a-3'])
e('azure-database-migration-service', P := 'Azure Database Migration Service', P, P, 'product', 'keep-en', 'verified', 'der',
  avoid=['Azure-Datenbankmigrationsdienst'], concerns=['products-a-6'])
for en, id, art in [('Azure Storage', 'azure-storage', 'das'), ('Azure Blob Storage', 'azure-blob-storage', 'der'),
                    ('Azure Data Lake Storage Gen2', 'azure-data-lake-storage', None)]:
    e(id, en, en, en, 'product', 'keep-en', 'verified', art)
e('azure-files', 'Azure Files', 'Azure Files', 'Azure Files', 'product', 'keep-en', 'verified',
  avoid=['Azure-Dateien', 'Azure Dateispeicher'], d='Study guide form; others are MT variants.', concerns=['products-a-4', 'concepts-2-8'])
e('azure-table-storage', 'Azure Table storage', 'Azure Table storage', 'Azure Table Storage', 'product', 'keep-en', 'verified', 'der',
  variants=['Azure-Tabellenspeicher'], d='Study guide form. Tabellenspeicher appears in docs, allowed as variant but not used.', concerns=['products-a-5'])
e('azure-file-sync', 'Azure File Sync', 'Azure File Sync', 'Azure-Dateisynchronisierung', 'product', 'official', 'verified', 'die', concerns=['products-a-7'])
e('azure-cosmos-db', 'Azure Cosmos DB', 'Azure Cosmos DB', 'Azure Cosmos DB', 'product', 'keep-en', 'verified')
for api in ['NoSQL', 'MongoDB', 'Table', 'Apache Cassandra', 'Apache Gremlin', 'PostgreSQL']:
    en = 'Azure Cosmos DB for ' + api
    e('cosmos-db-' + api.split()[-1].lower(), en, en, en, 'product', 'keep-en', 'verified' if api in ('NoSQL', 'Table') else 'decided',
      m='Cosmos DB', variants=['Azure Cosmos DB für ' + api], avoid=['Azure Cosmos DB für Tabellen'] if api == 'Table' else [],
      note='German pages also write "für" instead of "for"; both mean the same API.',
      d='Terminology collection (rank 2) and page titles keep "for"; prose "für" allowed as variant. One form across all six APIs.',
      concerns=['products-a-2', 'concepts-2-11'])
for en, id in [('Azure Data Factory', 'azure-data-factory'), ('Azure Databricks', 'azure-databricks'), ('Azure Synapse Analytics', 'azure-synapse-analytics'),
               ('Microsoft Purview', 'microsoft-purview'), ('Microsoft Fabric', 'microsoft-fabric'), ('OneLake', 'onelake'),
               ('Azure Stream Analytics', 'azure-stream-analytics'), ('Azure Event Hubs', 'azure-event-hubs'), ('Azure IoT Hub', 'azure-iot-hub'),
               ('Power BI', 'power-bi'), ('Power BI Desktop', 'power-bi-desktop'), ('Eventstream', 'fabric-eventstream'), ('Eventhouse', 'fabric-eventhouse'),
               ('Data Factory in Microsoft Fabric', 'fabric-data-factory')]:
    e(id, en, en, en, 'product', 'keep-en', 'verified', 'der' if en in ('Azure Data Factory', 'Eventstream') else None)
e('azure-data-explorer', 'Azure Data Explorer', 'Azure Data Explorer', 'Azure Data Explorer', 'product', 'keep-en', 'verified',
  variants=['Azure-Daten-Explorer'], concerns=['products-b-8'])
e('fabric-lakehouse', 'Fabric Lakehouse', 'Lakehouse', 'Lakehouse', 'product', 'keep-en', 'verified', 'das',
  avoid=['Seehaus', 'Seehäuser'], d='Gender from Terminology collection (Neuter).', concerns=['products-b-7'])
e('fabric-warehouse', 'Fabric Warehouse', 'Warehouse', 'Warehouse', 'product', 'keep-en', 'decided', 'das',
  m='Warehouse', avoid=['Lagerhaus', 'Lagerhäuser'], d='Item name English everywhere except MT slips; das by analogy with das Data Warehouse.', concerns=['products-b-7'])
e('fabric-mirroring', 'Mirroring in Microsoft Fabric', 'Mirroring', 'Spiegelung', 'feature', 'both', 'verified', 'die',
  variants=['Fabric Mirroring'], note='Microsoft uses both "Spiegelung" and "Mirroring".',
  d='Docs and Terminology say Spiegelung; DP-900 modules say Fabric Mirroring. Show both.', concerns=['products-b-1'])
e('onelake-shortcuts', 'OneLake shortcuts', 'OneLake shortcuts', 'OneLake-Verknüpfungen', 'feature', 'both', 'verified', 'die',
  m='Verknüpfung', avoid=['OneLake-Tastenkombinationen', 'Tastenkombination'],
  note='"Tastenkombinationen" on some German pages is a translation error (keyboard shortcuts).', concerns=['products-b-2'])
e('fabric-real-time-intelligence', 'Real-Time Intelligence', 'Real-Time Intelligence', 'Real-Time Intelligence', 'product', 'keep-en', 'decided',
  m='Real-Time Intelligence', variants=['Echtzeitintelligenz'], note='Training module titles translate it as "Echtzeitintelligenz".',
  d='Product docs keep the English name; module titles are lower authority.', concerns=['products-b-3', 'concepts-2-18'])
e('fabric-real-time-hub', 'Real-Time hub', 'Real-Time hub', 'Echtzeit-Hub', 'product', 'both', 'verified', 'der',
  variants=['Real-Time Hub', 'Real-Time-Hub', 'Echtzeithub'], d='Terminology collection (rank 2) gives Echtzeit-Hub; English shown alongside.', concerns=['products-b-4'])
e('fabric-activator', 'Activator', 'Activator', 'Activator', 'product', 'both', 'decided', None,
  m='ktivator', variants=['Fabric Activator', 'Aktivator'], avoid=['Aktivierer'],
  note='German pages also call it "Aktivator".', d='Name is translated on its own page but English on the hub; keep English, show Aktivator.', concerns=['products-b-5'])
e('fabric-real-time-dashboards', 'Real-Time Dashboards', 'Real-Time Dashboard', 'Echtzeitdashboard', 'feature', 'both', 'decided', 'das',
  m='Dashboard', variants=['Echtzeit-Dashboard', 'Real-Time Dashboard'], d='Mixed spellings; choose the joined German form plus English.', concerns=['products-b-6'])
e('power-bi-service', 'Power BI service', 'Power BI service', 'Power BI-Dienst', 'product', 'official', 'verified', 'der', concerns=['products-b-9'])

# ---------- core concepts (domain 1) ----------
C = 'data (structured / semi-structured / unstructured data)'
e('structured-data', C, 'structured data', 'strukturierte Daten', 'concept', 'official', 'verified', None, m='trukturierte Daten')
e('semi-structured-data', C, 'semi-structured data', 'halbstrukturierte Daten', 'concept', 'official', 'verified', None, m='halbstrukturiert',
  variants=['teilweise strukturierte Daten'], d='Study guide (rank 1) wins over module.', concerns=['concepts-1-2'])
e('unstructured-data', C, 'unstructured data', 'unstrukturierte Daten', 'concept', 'official', 'verified', None, m='nstrukturiert')
e('file-format', 'data file / file format', 'file format', 'Dateiformat', 'concept', 'official', 'verified', 'das')
e('delimited-text-file', 'delimited text file', 'delimited text file', 'durch Trennzeichen getrennte Textdatei', 'concept', 'official', 'verified', 'die',
  m='Trennzeichen', variants=['Textdatei mit Trennzeichen'])
for c, id, de, art, var in [('data store', 'data-store', 'Datenspeicher', 'der', []), ('database', 'database', 'Datenbank', 'die', []),
                            ('relational database', 'relational-database', 'relationale Datenbank', 'die', []),
                            ('non-relational database', 'non-relational-database', 'nicht relationale Datenbank', 'die', ['nichtrelationale Datenbank'])]:
    e(id, c, c, de, 'concept', 'official', 'verified', art, m=de.split()[-1], variants=var, concerns=['concepts-1-7'] if var else [])
e('transactional-workload', 'transactional workload', 'transactional workload', 'Transaktionsworkload', 'concept', 'official', 'verified', 'die', m='Transaktionsworkload')
e('analytical-workload', 'analytical workload', 'analytical workload', 'Analyseworkload', 'concept', 'official', 'verified', 'die',
  m='workload', variants=['analytische Workload'], concerns=['concepts-1-6'])
e('oltp', 'online transaction processing (OLTP)', 'online transaction processing (OLTP)', 'Onlinetransaktionsverarbeitung (OLTP)', 'concept', 'official', 'verified', 'die', m='OLTP')
e('olap', 'online analytical processing (OLAP)', 'online analytical processing (OLAP)', 'analytische Onlineverarbeitung (OLAP)', 'concept', 'official', 'verified', 'die',
  m='OLAP', variants=['OLAP (Online Analytical Processing)'], d='Terminology collection form, symmetric with OLTP.', concerns=['concepts-1-12'])
e('acid', 'ACID (atomicity, consistency, isolation, durability)', 'ACID (atomicity, consistency, isolation, durability)',
  'ACID (Atomarität, Konsistenz, Isolation, Dauerhaftigkeit)', 'concept', 'official', 'verified', None,
  m='Konsistenz', avoid=['Atomität'], d='Terminology collection "Atomarität"; module "Atomität" is a typo.', concerns=['concepts-1-10'])
e('database-administrator', 'database administrator', 'database administrator', 'Datenbankadministrator', 'role', 'official', 'verified', 'der',
  m='Datenbankadministrator', note='In this app, Brightspoke staff are introduced with their English role title.',
  d='Exam term from the study guide; staff references use English titles (Markus, 2026-12-09).', concerns=['concepts-1-4'])
e('data-engineer', 'data engineer', 'data engineer', 'Data Engineer', 'role', 'keep-en', 'verified', None,
  m='Data Engineer', avoid=['Dateningenieur', 'Datentechniker'], note='The German study guide keeps the English title.',
  d='Study guide (rank 1) keeps English; module forms are MT.', concerns=['concepts-1-1'])
e('data-analyst', 'data analyst', 'data analyst', 'Datenanalyst', 'role', 'official', 'verified', 'der',
  m='Datenanalyst', variants=['Data Analyst'], note='In this app, Brightspoke staff are introduced with their English role title.',
  d='Study guide says Datenanalysten; exam likely the same.', concerns=['concepts-1-3'])
for c, id, de, art, mm in [('normalization', 'normalization', 'Normalisierung', 'die', None), ('table', 'table', 'Tabelle', 'die', None),
                           ('row', 'row', 'Zeile', 'die', None), ('column', 'column', 'Spalte', 'die', None),
                           ('primary key', 'primary-key', 'Primärschlüssel', 'der', None), ('foreign key', 'foreign-key', 'Fremdschlüssel', 'der', None),
                           ('index', 'index', 'Index', 'der', None), ('stored procedure', 'stored-procedure', 'gespeicherte Prozedur', 'die', None),
                           ('query', 'query', 'Abfrage', 'die', None), ('statement (SQL statement)', 'sql-statement', 'SQL-Anweisung', 'die', 'Anweisung'),
                           ('high availability', 'high-availability', 'Hochverfügbarkeit', 'die', None),
                           ('open-source database', 'open-source-database', 'Open-Source-Datenbank', 'die', 'Open-Source')]:
    e(id, c, c.split(' (')[0], de, 'concept', 'official', 'verified', art, m=mm)
e('view', 'view', 'view', 'Ansicht', 'concept', 'official', 'verified', 'die', variants=['Sicht'], concerns=['concepts-1-5'])
for c, id, en, de in [('Structured Query Language (SQL)', 'sql', 'Structured Query Language (SQL)', 'SQL (Structured Query Language)'),
                      ('Data Definition Language (DDL)', 'ddl', 'Data Definition Language (DDL)', 'DDL (Data Definition Language, Datendefinitionssprache)'),
                      ('Data Manipulation Language (DML)', 'dml', 'Data Manipulation Language (DML)', 'DML (Data Manipulation Language, Datenbearbeitungssprache)'),
                      ('Data Control Language (DCL)', 'dcl', 'Data Control Language (DCL)', 'DCL (Data Control Language, Datenkontrollsprache)')]:
    e(id, c, en, de, 'concept', 'keep-en', 'verified', None, m=en.split(' (')[0].split()[1] if id != 'sql' else 'SQL',
      d='Training keeps the English expansion; German gloss from the Terminology collection added for understanding.', concerns=['concepts-1-12'])
for c, id, en in [('Infrastructure as a service (IaaS)', 'iaas', 'IaaS'), ('Platform as a service (PaaS)', 'paas', 'PaaS'), ('Software as a service (SaaS)', 'saas', 'SaaS')]:
    e(id, c, c, f"{en} ({c.split(' (')[0].replace(' ', '-').replace('as-a-service','as-a-Service').title().replace('-As-A-','-as-a-')})", 'concept', 'keep-en', 'verified', None, m=en)
e('managed-instance', 'managed instance', 'managed instance', 'verwaltete Instanz', 'concept', 'official', 'verified', 'die', m='verwaltete Instanz')
e('elastic-pool', 'elastic pool', 'elastic pool', 'Pool für elastische Datenbanken', 'concept', 'official', 'verified', 'der',
  m='elastische', variants=['elastischer Pool'], concerns=['concepts-1-8'])
e('serverless', 'serverless (compute tier)', 'serverless', 'serverlos', 'concept', 'both', 'decided', None, m='erverl',
  variants=['Serverless'], d='Docs mix Serverless/serverlos; Terminology gives serverlos. Show English.', concerns=['concepts-1-9'])
e('backup', 'backup / point-in-time restore', 'backup', 'Sicherung', 'concept', 'official', 'verified', 'die', m='Sicherung', variants=['Backup'])
e('point-in-time-restore', 'backup / point-in-time restore', 'point-in-time restore', 'Zeitpunktwiederherstellung', 'concept', 'both', 'verified', 'die',
  m='Wiederherstellung', variants=['Point-in-Time-Wiederherstellung', 'Wiederherstellung zu einem bestimmten Zeitpunkt'],
  d='Terminology collection (rank 2) over module; English shown because three German forms circulate.', concerns=['concepts-1-11'])

# Pilot 2.1 terms (evidence/pilot-2.1-terms.json)
e('composite-key', 'composite key', 'composite key', 'zusammengesetzter Schlüssel', 'concept', 'both', 'decided', None,
  note='Microsoft has only the compound "zusammengesetzte Primärschlüsseleinschränkung"; write "zusammengesetzter Schlüssel (composite key)".',
  d='Standard German term; no stand-alone Microsoft quote, so decided.', concerns=['pilot-2.1-questions-a-1', 'pilot-2.1-questions-b-2'])
e('referential-integrity', 'referential integrity', 'referential integrity', 'referenzielle Integrität', 'concept', 'official', 'verified', None,
  avoid=['relationale Integrität'], variants=['referentielle Integrität'], d='Majority spelling on de-de SQL docs.', concerns=['pilot-2.1-questions-a-1'])
e('trigger', 'trigger (database trigger)', 'trigger', 'Trigger', 'concept', 'keep-en', 'verified', 'der',
  avoid=['Auslöser'], note='The DP-900 module says "gespeicherter Prozeduren und Trigger".', concerns=['pilot-2.1-questions-b-1'])
e('constraint', 'constraint (foreign key constraint, CHECK constraint)', 'constraint', 'Einschränkung', 'concept', 'both', 'verified', None,
  m='Einschränkung', avoid=['Fremdschlüsselbeschränkung', 'Primärschlüsselbedingung'],
  note='Compounds: Fremdschlüsseleinschränkung, CHECK-Einschränkung. First use "Einschränkung (Constraint)", because the plain German word is ambiguous.',
  concerns=['pilot-2.1-questions-a-3'])
e('join', 'join (SQL JOIN, inner join)', 'join', 'Verknüpfung', 'concept', 'both', 'verified', None,
  note='The DP-900 module says "Verknüpfungen" and "JOIN-Klausel"; the keyword JOIN stays. First use "Verknüpfung (Join)".', concerns=['pilot-2.1-questions-a-3'])
for abbr, long in [('TCL', 'Transaction Control Language'), ('DQL', 'Data Query Language')]:
    e(abbr.lower(), f'{long} ({abbr})', f'{long} ({abbr})', f'{abbr} ({long})', 'concept', 'keep-en', 'decided', None,
      note='Not taught in DP-900 (the module files SELECT under DML); appears only as a distractor.', d='No German Microsoft term; keep English.',
      concerns=['pilot-2.1-questions-a-2'])

# ---------- domain 3 ----------
for c, id, en, de in [('key-value store', 'key-value-store', 'key-value store', 'Schlüssel-Wert-Speicher'),
                      ('document database', 'document-database', 'document database', 'Dokumentdatenbank'),
                      ('column-family database', 'column-family-database', 'column-family database', 'Spaltenfamiliendatenbank')]:
    e(id, c, en, de, 'concept', 'both', 'decided', 'der' if 'Speicher' in de else 'die', m=de[:8],
      note='No official German term found; the English term is shown alongside.',
      d='No rank 1-3 source names the store type; built from attested parts (Schlüssel-Wert, Dokument, Spaltenfamilie).', concerns=[f'concepts-2-{n}' for n in (1, 2, 3)])
e('graph-database', 'graph database', 'graph database', 'Graphdatenbank', 'concept', 'official', 'verified', 'die', m='Graph', variants=['Graph-Datenbank'],
  avoid=['Diagrammdatenbank'], concerns=['concepts-2-4'])
e('nosql', 'NoSQL', 'NoSQL', 'NoSQL', 'concept', 'keep-en', 'verified')
e('blob', 'blob', 'blob', 'Blob', 'concept', 'keep-en', 'verified', 'das')
for en, id, de in [('block blob', 'block-blob', 'Blockblob'), ('page blob', 'page-blob', 'Seitenblob'), ('append blob', 'append-blob', 'Anfügeblob')]:
    e(id, 'block blob / page blob / append blob', en, de, 'concept', 'both', 'verified', 'das', m=de[:5],
      avoid=['Blockieren von Blobs', 'Blobs anfügen'], d='Terminology collection forms; English shown because headings have MT errors.', concerns=['concepts-2-5'])
e('container', 'container (blob container)', 'container', 'Container', 'concept', 'keep-en', 'verified', 'der')
e('storage-account', 'storage account', 'storage account', 'Speicherkonto', 'concept', 'official', 'verified', 'das', concerns=['concepts-2-6'])
for en, id, de, mm in [('hot access tier', 'access-tier-hot', 'heiße Zugriffsebene', 'heiße'), ('cool access tier', 'access-tier-cool', 'kalte Zugriffsebene', 'kalte'),
                       ('cold access tier', 'access-tier-cold', 'Zugriffsebene „Cold“', 'Cold'), ('archive access tier', 'access-tier-archive', 'Archivzugriffsebene', 'Archiv')]:
    e(id, 'access tier (hot / cool / cold / archive)', en, de, 'concept', 'both', 'verified', 'die', m=mm, avoid=['Kaltleiste'],
      note='Always read the English tier name: German "kalt" means Cool, and Cold keeps its English name.',
      d='Docs use kalt = Cool and leave Cold English; Terminology agrees for heiß/kalt/Archiv. Always show the English name.', concerns=['concepts-2-7'])
e('hierarchical-namespace', 'hierarchical namespace', 'hierarchical namespace', 'hierarchischer Namespace', 'concept', 'official', 'verified', 'der', m='Namespace')
e('file-share', 'file share', 'file share', 'Dateifreigabe', 'concept', 'official', 'verified', 'die')
e('smb-nfs', 'Server Message Block (SMB) / Network File System (NFS)', 'Server Message Block (SMB) / Network File System (NFS)',
  'Server Message Block (SMB) / Network File System (NFS)', 'concept', 'keep-en', 'verified', None, m='Server Message Block')
e('partition-key', 'partition key', 'partition key', 'Partitionsschlüssel', 'concept', 'official', 'verified', 'der')
e('row-key', 'row key', 'row key', 'Zeilenschlüssel', 'concept', 'official', 'verified', 'der')
e('entity', 'entity (Table storage)', 'entity', 'Entität', 'concept', 'official', 'verified', 'die')
e('request-unit', 'request unit (RU)', 'request unit (RU)', 'Anforderungseinheit (RU)', 'concept', 'official', 'verified', 'die', m='Anforderungseinheit')
e('consistency-level', 'consistency level', 'consistency level', 'Konsistenzebene', 'concept', 'both', 'decided', 'die', m='Konsistenz',
  variants=['Konsistenzstufe'], avoid=['Konsistenzgrad', 'Konsistenzniveau'],
  note='Level names: Stark (Strong), Begrenzte Veraltung (Bounded Staleness), Sitzung (Session), Konsistentes Präfix (Consistent Prefix), Letztlich (Eventual). Always read the English names.',
  d='Four words for "level" and varying level names across module and docs. Pick the most frequent German forms and always show English.', concerns=['concepts-2-9'])
e('multi-region-writes', 'multi-region writes / global distribution', 'multi-region writes', 'Schreibvorgänge in mehreren Regionen', 'concept', 'official', 'decided', None,
  m='mehreren Regionen', variants=['Multi-Region-Schreibvorgänge'], avoid=['Schreibbereiche'], concerns=['concepts-2-10'])
e('global-distribution', 'multi-region writes / global distribution', 'global distribution', 'globale Verteilung', 'concept', 'official', 'verified', 'die', m='global')
e('api', 'API (Cosmos DB API)', 'API', 'API', 'concept', 'keep-en', 'verified', 'die', concerns=['concepts-2-11'])

# ---------- domain 4 ----------
e('data-ingestion', 'data ingestion', 'data ingestion', 'Datenerfassung', 'concept', 'official', 'verified', 'die',
  variants=['Datenaufnahme'], avoid=['Dateningestion'], d='Study guide and Terminology say Datenerfassung.', concerns=['concepts-2-12'])
e('data-processing', 'data processing', 'data processing', 'Datenverarbeitung', 'concept', 'official', 'verified', 'die')
e('etl', 'extract, transform, load (ETL) / extract, load, transform (ELT)', 'extract, transform, load (ETL)', 'Extrahieren, Transformieren und Laden (ETL)', 'concept', 'official', 'verified', None, m='Extrahieren')
e('elt', 'extract, transform, load (ETL) / extract, load, transform (ELT)', 'extract, load, transform (ELT)', 'Extrahieren, Laden und Transformieren (ELT)', 'concept', 'official', 'decided', None,
  m='Extrahieren', d='By symmetry with the attested ETL form.')
e('pipeline', 'pipeline', 'pipeline', 'Pipeline', 'concept', 'keep-en', 'verified', 'die')
e('activity', 'activity (pipeline activity)', 'activity', 'Aktivität', 'concept', 'official', 'verified', 'die')
e('data-warehouse', 'data warehouse', 'data warehouse', 'Data Warehouse', 'concept', 'keep-en', 'verified', 'das')
e('data-lake', 'data lake', 'data lake', 'Data Lake', 'concept', 'keep-en', 'verified', 'der', avoid=['Datensee', 'Datenseen'],
  d='Study guide and Terminology keep Data Lake (masculine); "Datensee" is MT.', concerns=['concepts-2-13'])
e('data-lakehouse', 'data lakehouse', 'data lakehouse', 'Data Lakehouse', 'concept', 'keep-en', 'verified', 'das')
e('star-schema', 'star schema', 'star schema', 'Sternschema', 'concept', 'official', 'verified', 'das')
e('fact-table', 'fact table', 'fact table', 'Faktentabelle', 'concept', 'official', 'verified', 'die')
e('dimension-table', 'dimension table', 'dimension table', 'Dimensionstabelle', 'concept', 'official', 'verified', 'die', avoid=['Bemaßungstabelle'], concerns=['concepts-2-14'])
e('apache-spark', 'Apache Spark', 'Apache Spark', 'Apache Spark', 'product', 'keep-en', 'verified')
e('notebook', 'notebook', 'notebook', 'Notebook', 'concept', 'keep-en', 'decided', 'das', variants=['Notizbuch'],
  d='Product UI and body text use Notebook; headings with Notizbuch are MT.', concerns=['concepts-2-15'])
e('batch-processing', 'batch processing', 'batch processing', 'Batchverarbeitung', 'concept', 'official', 'verified', 'die', variants=['Stapelverarbeitung'], concerns=['concepts-2-16'])
e('stream-processing', 'stream processing / streaming data', 'stream processing', 'Streamverarbeitung', 'concept', 'official', 'decided', 'die',
  variants=['Datenstromverarbeitung'], d='Most frequent form in the module; study guide keeps "Streaming-".', concerns=['concepts-2-17'])
e('streaming-data', 'stream processing / streaming data', 'streaming data', 'Streamingdaten', 'concept', 'official', 'verified', None, m='Streaming')
e('real-time-analytics', 'real-time analytics', 'real-time analytics', 'Echtzeitanalysen', 'concept', 'official', 'verified', None, m='Echtzeit', concerns=['concepts-2-18'])
e('event', 'event', 'event', 'Ereignis', 'concept', 'official', 'verified', 'das')
for en, id, de in [('tumbling window', 'tumbling-window', 'rollierendes Fenster'), ('hopping window', 'hopping-window', 'springendes Fenster'),
                   ('sliding window', 'sliding-window', 'gleitendes Fenster'), ('session window', 'session-window', 'Sitzungsfenster')]:
    e(id, 'window (tumbling / hopping / sliding / session window)', en, de, 'concept', 'both', 'verified', 'das', m=de.split()[0][:6],
      avoid=['Sturzfenster', 'kippendes Fenster'], d='Heading forms (and Terminology); English shown because prose switches to English.', concerns=['concepts-2-19'])
e('data-model', 'data model (Power BI)', 'data model', 'Datenmodell', 'concept', 'official', 'verified', 'das', concerns=['concepts-2-20'])
e('measure', 'measure', 'measure', 'Measure', 'concept', 'both', 'decided', 'das', variants=['Kennzahl'], avoid=['Maßnahme'],
  note='Power BI shows "Measure"; some pages say "Kennzahl".', d='Body text and Terminology keep Measure; Kennzahl listed. Maßnahme is MT.', concerns=['concepts-2-21'])
e('calculated-column', 'calculated column', 'calculated column', 'berechnete Spalte', 'concept', 'official', 'verified', 'die')
e('hierarchy', 'hierarchy', 'hierarchy', 'Hierarchie', 'concept', 'official', 'verified', 'die')
e('relationship', 'relationship (table relationship)', 'relationship', 'Beziehung', 'concept', 'official', 'verified', 'die')
e('report', 'report', 'report', 'Bericht', 'concept', 'official', 'verified', 'der')
e('dashboard', 'dashboard', 'dashboard', 'Dashboard', 'concept', 'keep-en', 'verified', 'das')
e('visualization', 'visualization / visual', 'visualization', 'Visualisierung', 'concept', 'official', 'verified', 'die', concerns=['concepts-2-22'])
e('visual', 'visualization / visual', 'visual', 'Visual', 'concept', 'keep-en', 'verified', 'das', variants=['visuelles Element', 'visuelles Objekt'], concerns=['concepts-2-22'])
V = 'bar chart / column chart / line chart / pie chart / scatter plot / map / matrix / card / table visual'
for en, id, de, r, s, var in [('bar chart', 'bar-chart', 'Balkendiagramm', 'official', 'verified', []), ('column chart', 'column-chart', 'Säulendiagramm', 'official', 'verified', []),
                              ('line chart', 'line-chart', 'Liniendiagramm', 'official', 'verified', []), ('pie chart', 'pie-chart', 'Kreisdiagramm', 'official', 'verified', ['Tortendiagramm']),
                              ('scatter plot', 'scatter-plot', 'Punktdiagramm', 'both', 'verified', ['Streudiagramm']),
                              ('map', 'map-visual', 'Karte', 'both', 'decided', ['Kartendarstellung']), ('card', 'card-visual', 'Karte', 'both', 'decided', ['Kartenvisual']),
                              ('matrix', 'matrix-visual', 'Matrix', 'official', 'verified', []), ('table visual', 'table-visual', 'Tabelle', 'official', 'verified', [])]:
    mm = {'map-visual': 'geografisch', 'card-visual': 'Kartenvisual'}.get(id, de)
    e(id, V, en, de, 'concept', r, s, 'das' if 'diagramm' in de else 'die', m=mm, variants=var,
      note='"Karte" means both the map and the card visual; the English name settles it.' if de == 'Karte' else '',
      d='Ambiguous German; always show English.' if r == 'both' else '', concerns=['concepts-2-23'] if r == 'both' else [])
e('semantic-model', 'semantic model', 'semantic model', 'Semantikmodell', 'concept', 'both', 'decided', 'das',
  variants=['semantisches Modell', 'Power BI-Semantikmodell'], avoid=['semantic-Modell'],
  d='Two German compounds in use; Semantikmodell matches the product compound form.', concerns=['concepts-2-24'])
e('workspace', 'workspace', 'workspace', 'Arbeitsbereich', 'concept', 'official', 'verified', 'der')
e('tenant', 'tenant', 'tenant', 'Mandant', 'concept', 'official', 'verified', 'der', avoid=['Mieter'], concerns=['concepts-2-25'])
e('capacity', 'capacity', 'capacity', 'Kapazität', 'concept', 'official', 'verified', 'die')

# ---------- exam vocabulary ----------
e('exam', 'exam', 'exam', 'Prüfung', 'exam-term', 'official', 'verified', 'die', avoid=['Examen'], d='Study guide uses Prüfung.', concerns=['exam-phrases-4'])
e('study-guide', 'study guide', 'study guide', 'Studienleitfaden', 'exam-term', 'official', 'verified', 'der', avoid=['Kursleitfaden'], concerns=['exam-phrases-5'])
e('skills-measured', 'skills measured', 'skills measured', 'gemessene Fähigkeiten', 'exam-term', 'official', 'verified', None, m='gemessene Fähigkeiten',
  d='Heading wording of the German study guide.', concerns=['exam-phrases-6'])
e('practice-assessment', 'practice assessment', 'practice assessment', 'Übungsbewertung', 'exam-term', 'official', 'verified', 'die', concerns=['exam-phrases-8'])
e('passing-score', 'passing score', 'passing score', 'Mindestpunktzahl', 'exam-term', 'official', 'verified', 'die')
e('certification', 'certification', 'certification', 'Zertifizierung', 'exam-term', 'official', 'verified', 'die')
e('case-study', 'case study', 'case study', 'Fallstudie', 'exam-term', 'official', 'verified', 'die')
e('drag-and-drop', 'drag and drop', 'drag and drop', 'Drag & Drop', 'exam-term', 'keep-en', 'verified', 'das', m='Drag')
e('certification-name', 'certification', 'Microsoft Certified: Azure Data Fundamentals', 'Microsoft Certified: Azure Data Fundamentals', 'exam-term', 'keep-en', 'decided', None,
  m='Zertifizierung', variants=['Microsoft zertifiziert: Grundlagen zu Azure-Daten'],
  note='The credential keeps its English name; the German certification page translates it.',
  d='German pages give three different names; the credential itself is issued in English.', concerns=['exam-phrases-11'])
e('exam-title', 'certification', 'Exam DP-900: Microsoft Azure Data Fundamentals', 'Prüfung DP-900: Datengrundlagen von Microsoft Azure', 'exam-term', 'both', 'decided', 'die',
  m='Zertifizierung', d='Title from the German study guide H1 (quoted in STATUS.md, step 0).', concerns=['exam-phrases-11'])
# Exam outline and exam experience (evidence/exam-outline.json, fetched 2026-12-09 from the de-de study guide and
# exam-experience page). The app's English UI says "domain" for Microsoft's "functional group".
e('objective', 'objective', 'objective', 'Ziel', 'exam-term', 'official', 'verified', 'das', m='Ziele',
  note="The study guide's word for the items inside each group. The app's objectives 1.1 to 4.3 are these.",
  d='"Lernziel" and "Prüfungsziel" do not occur on the de-de study guide.')
e('functional-group', 'functional group', 'domain (functional group)', 'funktionale Gruppe', 'exam-term', 'official', 'verified', 'die', m='funktionalen Gruppen',
  avoid=['Domäne'], note="The study guide's top level (1 to 4), which the app calls a domain in English.",
  d='Only German name for the outline level; Domäne appears on the pages only for internet domains.')
e('skills-at-a-glance', 'skills at a glance', 'skills at a glance', 'Qualifikationen auf einen Blick', 'exam-term', 'official', 'verified', None)
e('audience-profile', 'audience profile', 'audience profile', 'Zielgruppenprofil', 'exam-term', 'official', 'verified', 'das')
e('learning-path', 'learning path', 'learning path', 'Lernpfad', 'exam-term', 'official', 'verified', 'der', m='Lernpfaden')
e('module', 'module', 'module', 'Modul', 'exam-term', 'official', 'verified', 'das', m='Modulen')
e('review-screen', 'review screen', 'review screen', 'Überprüfungsbildschirm', 'exam-term', 'official', 'verified', 'der')
e('score-report', 'score report', 'score report', 'Ergebnisbericht', 'exam-term', 'official', 'verified', 'der', m='Ergebnisberichte')
e('time-remaining', 'time remaining', 'time remaining', 'verbleibende Zeit', 'exam-term', 'official', 'verified', None)
e('question', 'question', 'question', 'Frage', 'exam-term', 'official', 'verified', 'die', m='Fragen')
# Exam UI and instructions: no German source exists (exam demo is English-only, practice assessment is a
# JS app, checked 2026-12-09), so these are decided, in "du" form, with English shown alongside.
D_UI = 'The German exam UI is not publicly viewable; the exam demo exists only in English.'
e('hot-area', 'hot area', 'hot area', 'Heißer Bereich', 'exam-term', 'both', 'decided', None,
  d='Only source is a machine-translated video heading; kept because it is the only German name, English shown.', concerns=['exam-phrases-2'])
e('build-list', 'build list', 'build list', 'Buildliste', 'exam-term', 'both', 'decided', 'die', d='Only German source (video heading); English shown.', concerns=['exam-phrases-3'])
e('mark-for-review', 'Mark for review', 'Mark for review', 'zur Überprüfung markieren', 'exam-term', 'both', 'decided', None, d=D_UI, concerns=['exam-phrases-9'])
e('multiple-choice', 'multiple choice', 'multiple choice', 'Multiple Choice', 'exam-term', 'keep-en', 'decided', None, m='Mehrfachauswahl',
  d='Common German usage; "Mehrfachauswahl" means multi-select, see multi-select.', concerns=['exam-phrases-10'])
e('multi-select', 'multiple choice', 'multiple selection', 'Mehrfachauswahl', 'exam-term', 'official', 'decided', 'die',
  d='Attested on the German exam-experience page as a question-type heading.', concerns=['exam-phrases-10'])
X = 'Select TWO / Each correct selection / NOTE match / Select the answer that correctly completes the sentence'
for id, en, de in [('select-two', '(Select TWO.)', '(Wähle ZWEI aus.)'), ('select-three', '(Select THREE.)', '(Wähle DREI aus.)'),
                   ('each-correct-selection', 'Each correct selection is worth one point.', 'Jede richtige Auswahl ist einen Punkt wert.'),
                   ('each-correct-match', 'Each correct match is worth one point.', 'Jede richtige Zuordnung ist einen Punkt wert.'),
                   ('complete-the-sentence', 'Select the answer that correctly completes the sentence.', 'Wähle die Antwort, die den Satz richtig vervollständigt.'),
                   ('yes-no', 'Yes / No', 'Ja / Nein')]:
    e(id, X, en, de, 'exam-phrase', 'official', 'decided', None, d=D_UI + ' Own wording in du form; the schema test builds its German pattern from these.', concerns=['exam-phrases-1'])

# ---------- app vocabulary (kind 'ui': enforced in content, not shown to learners) ----------
e('rider', 'rider', 'rider (Brightspoke customer)', 'Kunde', 'ui', 'official', 'decided', 'der',
  avoid=['Rider', 'Ridern', 'Riders', 'Ridernummer', 'Ridernummern', 'Fahrende', 'Fahrenden', 'Fahrender', 'Fahrer', 'Fahrern', 'Fahrers'],
  note='Brightspoke riders are its customers: "Kunde", "Kundinnen und Kunden", "Kundschaft". The table name `riders` stays.',
  d='Markus, 2026-12-09. "Fahrende" also names travelling communities (Jenische, Sinti), so it is banned.',
  concerns=['pilot-2.1-flashcards-1', 'pilot-2.1-lesson-1', 'pilot-2.1-questions-a-3', 'pilot-2.1-questions-b-3', 'pilot-2.1-questions-c-3'])
e('zero', 'zero', 'zero (the number 0)', 'die Zahl 0', 'ui', 'official', 'decided', 'die',
  avoid=['null', 'Null'],
  note='German "null" reads as SQL NULL, so write "0", "die Zahl 0" or "der Wert 0". NULL (the missing value) stays uppercase NULL.',
  d='Opus, pilot 2.1: review-pilot-2.1-questions-b-1 found a distractor made defensible by "null" for zero.',
  concerns=['review-pilot-2.1-questions-b-1', 'review-pilot-2.1-questions-b-2'])
e('bike', 'bike', 'bike (Brightspoke e-bike)', 'E-Bike', 'ui', 'official', 'decided', 'das',
  note='Brightspoke rents e-bikes: "E-Bike", plural "E-Bikes"; "Rad" where it reads better. Not "Bike" alone. The table name `bikes` stays.',
  d='Opus, pilot 2.1: one word across the app.')

# ---------- wave 2.2 terms (evidence/terms-w2.2.json) ----------
W = lambda n: [f'terms-w2.2-{n}']
e('flexible-server', 'Flexible Server (Azure Database for PostgreSQL / MySQL deployment option)', 'Flexible Server', 'Flexible Server', 'feature', 'keep-en', 'verified', 'der',
  variants=['Flexibler Server', 'flexibler Server'], note='The DP-900 module writes both "Flexible Server" and "Flexibler Server"; the product page keeps it English. Compound: "Flexible Server-Bereitstellungsoption".',
  d='Module and product page both use the English name; it is also the portal label.', concerns=W(1))
for id, c, en, de_variants in [('general-purpose', 'General Purpose (Azure SQL service tier)', 'General Purpose', ['Universell', 'Allgemeiner Zweck', 'Allzweck']),
                               ('business-critical', 'Business Critical (service tier)', 'Business Critical', ['Unternehmenskritisch', 'Geschäftskritisch'])]:
    e(id, c, f'{en} (service tier)', en, 'feature', 'keep-en', 'verified', None, variants=de_variants,
      note=f'Service tier of Azure SQL. The de-de pages use the English name and also {", ".join(chr(8222)+v+chr(8220) for v in de_variants)}; the German exam may use any of them.',
      d='German pages disagree even within one page; the English name is the one form they all contain.', concerns=W(2 if id == 'general-purpose' else 3))
e('hyperscale', 'Hyperscale (service tier)', 'Hyperscale (service tier)', 'Hyperscale', 'feature', 'keep-en', 'verified', None, avoid=['Hyperskalierung'])
e('service-tier', 'service tier', 'service tier', 'Dienstebene', 'concept', 'official', 'verified', 'die', avoid=['Service-Ebene', 'Serviceebene'])
e('compute-tier', 'compute tier; serverless compute tier; provisioned compute', 'compute tier (serverless, provisioned)', 'Computeebene', 'concept', 'official', 'verified', 'die',
  m='Computeebene', avoid=['Compute-Ebene'], note='"serverlose Computeebene", "bereitgestellte Computeebene".', concerns=W(4))
e('logical-server', 'logical server (Azure SQL Database)', 'logical server', 'logischer Server', 'concept', 'official', 'verified', 'der')
e('single-database', 'single database (Azure SQL Database deployment option)', 'single database', 'Einzeldatenbank', 'concept', 'official', 'verified', 'die', concerns=W(5))
e('zone-redundancy', 'zone redundancy / zone-redundant', 'zone redundancy', 'Zonenredundanz', 'concept', 'official', 'verified', 'die', note='Adjective: "zonenredundant".')
e('azure-migrate', 'Azure Migrate', 'Azure Catalyst (formerly Azure Migrate)', 'Azure Catalyst (früher Azure Migrate)', 'product', 'keep-en', 'verified', None,
  note='Microsoft renamed Azure Migrate to Azure Catalyst in November 2026 and writes "Azure Catalyst (früher Azure Migrate)". The DP-900 module still says Azure Migrate, so the app names both.',
  d='Markus, 2026-12-10: follow the rename and keep the old name mentioned.', concerns=W(6))
e('sql-server-azure-arc', 'SQL Server enabled by Azure Arc', 'SQL Server enabled by Azure Arc', 'SQL Server enabled by Azure Arc', 'product', 'keep-en', 'verified', None,
  note='The de-de pages render this name six different ways; the page title keeps it English.', concerns=W(7))
e('defender-for-sql', 'Microsoft Defender for SQL', 'Microsoft Defender for SQL', 'Microsoft Defender for SQL', 'product', 'keep-en', 'decided', None,
  variants=['Defender für Azure SQL-Datenbanken'], note='Not found under this exact name on de-de pages; the Defender plan is called "Defender für Azure SQL-Datenbanken" there.',
  d='Same name as the English items; no German source for the exact name.', concerns=W(8))
e('microsoft-entra-id', 'Microsoft Entra ID', 'Microsoft Entra ID', 'Microsoft Entra ID', 'product', 'keep-en', 'verified', None)
e('lift-and-shift', 'lift and shift', 'lift and shift', 'Lift & Shift', 'concept', 'keep-en', 'verified', None, avoid=['Lift and Shift'], concerns=W(9))
e('on-premises', 'on-premises', 'on-premises', 'lokal', 'concept', 'official', 'verified', None, m='lokal',
  variants=['On-Premises'], note='"lokal", "lokale SQL Server-Installationen", "in der lokalen Umgebung". "On-Premises" also occurs; prefer "lokal".', concerns=W(10))
e('medallion-architecture', 'medallion architecture, bronze / silver / gold layer (Microsoft Fabric lakehouse)', 'medallion architecture (bronze, silver, gold layers)', 'Medallion-Architektur', 'concept', 'official', 'verified', 'die',
  avoid=['Medaillon-Architektur', 'Medaillenarchitektur', 'Bronze-Schicht', 'Silber-Schicht', 'Gold-Schicht'],
  note='Layers: "Bronzeschicht", "Silberschicht", "Goldschicht" (closed compounds, as on the Fabric page).', concerns=W(11) + W(12) + W(13))

# ---------- wave 3.1 terms (evidence/terms-w3.1.json) ----------
T = lambda n: [f'terms-w3.1-{n}']
e('lifecycle-management', 'lifecycle management policy', 'lifecycle management policy', 'Richtlinie zur Lebenszyklusverwaltung', 'feature', 'official', 'verified', 'die',
  m='Lebenszyklusverwaltung', note='Short form "Lebenszyklusverwaltung" (lifecycle management).', concerns=T(5))
e('rehydration', 'rehydration / rehydrate (from the archive tier)', 'rehydration (from the archive tier)', 'Rehydrierung', 'concept', 'both', 'verified', 'die',
  m='Rehydrierung', avoid=['Rehydratisierung', 'Rehydration'], variants=['Aktivierung'],
  note='Verb "rehydrieren". The de-de pages also say "Aktivierung"; write "Rehydrierung (rehydration)" on first use.', concerns=T(1))
e('lrs', 'locally redundant storage (LRS)', 'locally redundant storage (LRS)', 'lokal redundanter Speicher (LRS)', 'feature', 'official', 'verified', 'der', m='lokal redundant')
e('zrs', 'zone-redundant storage (ZRS)', 'zone-redundant storage (ZRS)', 'zonenredundanter Speicher (ZRS)', 'feature', 'official', 'verified', 'der', m='zonenredundant')
e('grs', 'geo-redundant storage (GRS), read-access geo-redundant storage (RA-GRS)', 'geo-redundant storage (GRS)', 'georedundanter Speicher (GRS)', 'feature', 'official', 'verified', 'der',
  m='georedundant', note='RA-GRS: "georedundanter Speicher mit Lesezugriff (RA-GRS)".', concerns=T(5))
e('redundancy', 'redundancy (storage redundancy)', 'redundancy', 'Redundanz', 'concept', 'official', 'verified', 'die', note='"Redundanzoption" for the setting.')
e('acl', 'access control list (ACL)', 'access control list (ACL)', 'Zugriffssteuerungsliste (ACL)', 'concept', 'official', 'verified', 'die', m='Zugriffssteuerungsliste')
e('azcopy', 'AzCopy (tool)', 'AzCopy', 'AzCopy', 'product', 'keep-en', 'verified', None, note='No article: "mit AzCopy"; Microsoft calls it a Befehlszeilenhilfsprogramm.')
e('early-deletion', 'early deletion (fee/penalty)', 'early deletion fee', 'Gebühr für frühzeitiges Löschen', 'concept', 'official', 'verified', 'die', m='frühzeitig', concerns=T(2))
e('performance-tier', 'standard / premium performance tier (storage account)', 'performance tier (Standard, Premium)', 'Leistungsstufe', 'concept', 'official', 'decided', 'die',
  note='"Standard-Leistungsstufe", "Premium-Leistungsstufe"; the tier names stay English.', d='Only "Premium-Leistungsstufe" is attested; Standard built the same way.', concerns=T(4))

# ---------- wave 3.1 review spot check (evidence/review-w3.1-terms.json) ----------
e('gzrs', 'geo-zone-redundant storage (GZRS)', 'geo-zone-redundant storage (GZRS)', 'geozonenredundanter Speicher (GZRS)', 'feature', 'official', 'verified', 'der', m='Geozonenredundant'.lower())
e('availability-zone', 'availability zone', 'availability zone', 'Verfügbarkeitszone', 'concept', 'official', 'verified', 'die')
e('service-endpoint', 'service endpoint', 'service endpoint', 'Dienstendpunkt', 'concept', 'official', 'verified', 'der')
e('private-endpoint', 'private endpoint', 'private endpoint', 'privater Endpunkt', 'concept', 'official', 'verified', 'der', m='private Endpunkt')
e('azure-rbac', 'Azure role-based access control (Azure RBAC)', 'Azure role-based access control (Azure RBAC)', 'rollenbasierte Zugriffssteuerung (RBAC)', 'concept', 'official', 'verified', 'die', m='rollenbasierte Zugriffssteuerung')
e('media-tier', 'media tier (Azure Files SSD/HDD)', 'media tier (Azure Files)', 'Medienebene', 'concept', 'official', 'verified', 'die', avoid=['Medienstufe'], note='"Medienebene SSD", "Medienebene HDD".')

# ---------- wave 3.2 terms (evidence/terms-w3.2.json) ----------
K = lambda n: [f'terms-w3.2-{n}']
CL = 'The de-de pages name the consistency levels several ways; write "German (English level name)" so the English exam name is always visible.'
for id, c, en, de, m, avoid, cs in [
    ('consistency-strong', 'Strong consistency', 'Strong (consistency level)', 'starke Konsistenz', 'stark', [], []),
    ('consistency-bounded-staleness', 'Bounded staleness', 'Bounded Staleness (consistency level)', 'begrenzte Veraltung', 'begrenzte veraltung', [], K(2)),
    ('consistency-session', 'Session consistency', 'Session (consistency level)', 'Sitzungskonsistenz', 'sitzung', [], []),
    ('consistency-consistent-prefix', 'Consistent prefix', 'Consistent Prefix (consistency level)', 'konsistentes Präfix', 'präfix', ['Einheitliches Präfix'], K(1)),
    ('consistency-eventual', 'Eventual consistency', 'Eventual (consistency level)', 'letztliche Konsistenz', 'letztlich', ['eventuelle Konsistenz'], K(3))]:
    e(id, c, en, de, 'feature', 'both', 'verified', 'die' if 'Konsistenz' in de or 'Veraltung' in de else 'das', m=m, avoid=avoid, note=CL, concerns=cs)
e('throughput', 'Throughput (RU/s)', 'throughput', 'Durchsatz', 'concept', 'official', 'verified', 'der', note='RU/s = "Anforderungseinheiten pro Sekunde (RU/s)".')
e('provisioned-throughput', 'Provisioned throughput', 'provisioned throughput', 'bereitgestellter Durchsatz', 'concept', 'official', 'verified', 'der', m='bereitgestellt')
e('autoscale', 'Autoscale throughput', 'autoscale', 'Autoskalierung', 'concept', 'official', 'verified', 'die', m='autoskal', note='"automatisch skalierter Durchsatz" for autoscale throughput.')
e('item', 'Item (Cosmos DB)', 'item (Cosmos DB item, Fabric item)', 'Element', 'concept', 'official', 'verified', 'das', note='Plural "Elemente". A Cosmos DB item and a Fabric item (lakehouse, warehouse …) are both "Element". Not "Artikel" or "Gegenstand".', concerns=K(7))
e('ttl', 'Time to live (TTL)', 'time to live (TTL)', 'Gültigkeitsdauer (TTL)', 'feature', 'both', 'verified', 'die', m='Gültigkeitsdauer',
  avoid=['Zeit bis Live', 'Zeit zum Leben'], note='de-de pages also say "Lebensdauer"; write "Gültigkeitsdauer (Time to Live, TTL)" on first use.', concerns=K(4))
e('replica', 'Replica', 'replica', 'Replikat', 'concept', 'official', 'verified', 'das')
e('failover', 'Service-managed failover', 'failover', 'Failover', 'concept', 'keep-en', 'verified', 'das', note='"serviceverwaltetes Failover".')
e('latency', 'Latency', 'latency', 'Latenz', 'concept', 'official', 'verified', 'die', note='"im einstelligen Millisekundenbereich" for single-digit millisecond.')

# ---------- wave 4.1 terms (evidence/terms-w4.1.json) ----------
F = lambda n: [f'terms-w4.1-{n}']
e('dataflow-gen2', 'Dataflow Gen2 / Dataflows Gen2', 'Dataflow Gen2', 'Dataflow Gen2', 'product', 'keep-en', 'verified', 'der', note='Plural "Dataflows Gen2"; the generic noun is "Datenfluss".')
e('sql-analytics-endpoint', 'SQL analytics endpoint', 'SQL analytics endpoint', 'SQL-Analyseendpunkt', 'feature', 'official', 'verified', 'der')
e('delta-table', 'Delta Lake / Delta table', 'Delta Lake, Delta table', 'Delta-Tabelle', 'concept', 'official', 'verified', 'die', m='Delta',
  note='"Delta Lake" stays English (the format); a table in it is a "Delta-Tabelle". "Delta Lake-Tabelle" also occurs.', concerns=F(5))
e('snowflake-schema', 'snowflake schema', 'snowflake schema', 'Schneeflockenschema', 'concept', 'official', 'verified', 'das', concerns=F(6))
e('linked-service', 'linked service (Azure Data Factory)', 'linked service', 'verknüpfter Dienst', 'concept', 'official', 'verified', 'der', m='verknüpft')
e('copy-activity', 'copy activity / Copy data activity', 'copy activity', 'Kopieraktivität', 'feature', 'both', 'decided', 'die',
  variants=['Copy-Aktivität', 'Daten kopieren'], note='The Fabric UI button is "Daten kopieren". Write "Kopieraktivität (Copy activity)" on first use.',
  d='Page title says "Copy-Aktivität", prose "Kopieraktivität"; the German compound reads better.', concerns=F(1))
e('orchestration', 'orchestrate / orchestration', 'orchestration', 'Orchestrierung', 'concept', 'official', 'verified', 'die', m='orchestr', note='Verb "orchestrieren".')
e('mpp', 'massively parallel processing (MPP)', 'massively parallel processing (MPP)', 'Massively Parallel Processing (MPP)', 'concept', 'keep-en', 'decided', None,
  note='German pages only say "Parallelverarbeitung"; keep the English name, explain it as massive Parallelverarbeitung.', d='No German source names MPP.', concerns=F(3))
e('surrogate-key', 'surrogate key', 'surrogate key', 'Ersatzschlüssel', 'concept', 'both', 'verified', 'der', note='One de-de source; write "Ersatzschlüssel (surrogate key)" on first use.')

# ---------- waves 4.2 and 4.3 terms (evidence/terms-w4.2-4.3.json) ----------
G = lambda n: [f'terms-w4.2-4.3-{n}']
e('kql', 'Kusto Query Language (KQL) / KQL database / KQL queryset', 'Kusto Query Language (KQL)', 'Kusto Query Language (KQL)', 'concept', 'keep-en', 'verified', None, m='KQL',
  note='"die KQL-Datenbank", "das KQL-Abfrageset".')
e('structured-streaming', 'Spark Structured Streaming', 'Spark Structured Streaming', 'Spark Structured Streaming', 'feature', 'keep-en', 'verified', None, m='Structured Streaming',
  note='Doc bodies keep the English name; some titles translate it.', concerns=G(5))
e('stream-analytics-job', 'Stream Analytics job / input / output', 'Stream Analytics job (input, output)', 'Stream Analytics-Auftrag', 'concept', 'official', 'verified', 'der', m='Auftrag',
  variants=['Stream Analytics-Job'], note='A job has an "Eingabe" (input) and an "Ausgabe" (output).', concerns=G(3))
e('copilot-power-bi', 'Copilot in Power BI', 'Copilot in Power BI', 'Copilot in Power BI', 'product', 'keep-en', 'verified', None)
e('key-influencers', 'key influencers visual', 'key influencers visual', 'Wichtige Einflussfaktoren', 'feature', 'both', 'decided', None,
  note='Write the visual as „Wichtige Einflussfaktoren“ (key influencers). The de-de pages use four wordings.', d='Most frequent de-de wording; English always shown.', concerns=G(1))
e('decomposition-tree', 'decomposition tree visual', 'decomposition tree', 'Analysebaum', 'feature', 'both', 'verified', 'der', concerns=G(2))
e('qna-visual', 'Q&A visual / Q&A feature', 'Q&A visual', 'Q&A-Visual', 'feature', 'keep-en', 'verified', 'das', m='Q&A', avoid=['F&A'],
  note='Retired in February 2027, with Copilot as the replacement (module and docs).', concerns=G(6))
e('drill', 'drill down / drill through', 'drill down, drill through', 'Drilldown', 'feature', 'keep-en', 'verified', 'der', note='"Drillthrough", "Drillup"; verb "einen Drilldown ausführen".')
e('refresh', 'refresh (scheduled refresh of a semantic model)', 'refresh (data refresh)', 'Aktualisierung', 'concept', 'official', 'verified', 'die', note='"Aktualisierungen planen", "Aktualisierungszeitplan".')
e('publish', 'publish (report from Power BI Desktop to the service)', 'publish', 'veröffentlichen', 'concept', 'official', 'verified', None, m='veröffentlich')
e('power-bi-app', 'app (Power BI app / workspace app)', 'app (Power BI app)', 'App', 'feature', 'official', 'verified', 'die', m='App',
  variants=['Arbeitsbereichs-App'], note='The docs now say "Arbeitsbereichs-App"; the DP-900 module says "App".', concerns=G(8))
e('storage-mode', 'import mode / DirectQuery / Direct Lake (storage modes)', 'storage mode (Import, DirectQuery, Direct Lake)', 'Speichermodus', 'concept', 'official', 'verified', 'der',
  m='modus', avoid=['Direkter See'], note='"Importmodus", "DirectQuery", "Direct Lake" (Direct Lake-Modus).', concerns=G(9))
e('date-table', 'date table / time intelligence', 'date table, time intelligence', 'Datumstabelle', 'concept', 'official', 'verified', 'die', note='time intelligence → "Zeitintelligenz".')

# ---------- wave 4.2 review spot check (evidence/review-w4.2-terms.json) ----------
e('sink', 'sink (stream processing output)', 'sink (stream processing)', 'Senke', 'concept', 'both', 'verified', 'die', note='Plural "Senken". Not "Sink" alone; first use "Senke (Sink)". The module also says "Ausgabeziel".')
e('perpetual-query', 'perpetual query', 'perpetual query', 'unbefristete Abfrage', 'concept', 'both', 'verified', 'die', m='unbefristet',
  variants=['perpetual-Abfrage'], note='Write "unbefristete Abfrage (Perpetual Query)" on first use.')

# ---------- wave guides: exam-day terms from the de-de credential pages (evidence/guides-exam-day-terms.json) ----------
e('proctor', 'proctor', 'proctor', 'Proktor', 'exam-term', 'both', 'verified', 'der', note='Microsoft\'s de-de online-exam page says "Proktor"; "Prüfungsaufsicht" is a plain-German variant.', variants=['Prüfungsaufsicht'], concerns=['guides-exam-day-3'])
e('accommodations', 'accommodations (exam)', 'accommodations', 'Hilfsmittel', 'exam-term', 'both', 'verified', None, avoid=['Unterkünfte'],
  note='Exam accommodations (extra time, assistive tools). The page title says "Hilfsmittel"; "Unterkünfte" on the online-exam page is a mistranslation.')
e('test-center', 'test center', 'test center', 'Testcenter', 'exam-term', 'official', 'verified', 'das', m='Testcenter')
e('active-screen', 'active screen', 'active screen', 'Aktiver Bildschirm', 'exam-term', 'both', 'verified', 'der',
  note='A question type; the only German source is a video heading, so the English is shown alongside, like hot area and build list.', concerns=['guides-exam-day-1'])

# ---------- assemble ----------
def sources(row):
    ev = evidence.get(row['c'], {})
    out, seen = [], set()
    needle = row['m'].lower()
    for f in sorted(ev.get('findings', []), key=lambda x: x.get('sourceRank') or 9):
        txt = (f.get('de', '') + ' ' + f.get('quote', '')).lower()
        if needle in txt and f.get('url') not in seen and 'GERMAN.tbx' not in (f.get('url') or '') and 'Terminology' not in (f.get('url') or ''):
            out.append({'url': f['url'], 'quote': f.get('quote', ''), 'checked': TODAY}); seen.add(f['url'])
        if len(out) == 2: break
    hits = tbx.get(row['c'], {})
    for k, hs in hits.items():
        for h in hs:
            if needle in h['de'].lower() or h['de'].lower() in needle:
                g = (h['gender'] or '').replace('NotSelected', 'no gender').replace('Other', 'no gender')
                out.append({'url': TBX_URL, 'quote': f"{k} → {h['de']} ({g})", 'checked': TODAY}); break
        else: continue
        break
    return out

entries, problems = [], []
for row in R:
    src = sources(row)
    status = row['status']
    if status == 'verified' and not src:
        problems.append(row['id']); status = 'decided'
        row['decision'] = (row['decision'] + ' ' if row['decision'] else '') + 'No quote matched automatically; downgraded to decided.'
    entries.append({'id': row['id'], 'en': row['en'], 'de': row['de'], 'kind': row['kind'], 'rule': row['rule'],
                    'article': row['article'], 'avoid': row['avoid'], 'variants': row['variants'], 'objectives': [],
                    'sources': src, 'status': status, 'note': row['note'] or None, 'decision': row['decision'] or None,
                    'concerns': row['concerns'], 'updated': TODAY})
ids = [x['id'] for x in entries]; assert len(ids) == len(set(ids)), [i for i in ids if ids.count(i) > 1]
os.makedirs(os.path.join(ROOT, 'src/content/i18n/de'), exist_ok=True)
json.dump(entries, open(os.path.join(ROOT, 'src/content/i18n/de/glossary.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
from collections import Counter
print(len(entries), 'entries', dict(Counter(x['status'] for x in entries)), dict(Counter(x['rule'] for x in entries)))
print('downgraded (no matching quote):', problems)
cov = {c for x in R for c in x['concerns']}
allc = {json.loads(l)['id'] for f in glob.glob(os.path.join(ROOT, 'translation/de/concerns/*.jsonl')) for l in open(f) if l.strip()}
print('concerns not yet ruled on in an entry:', sorted(allc - cov))
