// The service catalog: the Azure and Microsoft products the DP-900 bullets and
// the DP-900T00 modules name. Microsoft publishes no service list for DP-900, so
// each entry records the modules that name it. One-liners follow the modules;
// URLs and status notes come from the products' Microsoft Learn overview pages
// (checked 2026-11-27). Drills, flashcards, lesson service chips and question
// `services[]` tags all derive from this file. Never add facts from memory.

export interface Service {
  /** Stable slug used in question `services[]`, e.g. "cosmos-db-gremlin". */
  id: string
  name: string
  category: string
  /** What it is for, in plain words. */
  oneLiner: string
  /** Microsoft Learn overview page. */
  url: string
  /** DP-900T00 modules that name it (LEARN_MODULES ids); empty if only the study guide does. */
  modules: number[]
  /** The parent service's id, for APIs and components of a larger product. */
  featureOf?: string
  /** Retirement, renaming or succession, quoted or closely paraphrased from `url`. */
  status?: { kind: 'retiring' | 'successor' | 'note'; text: string }
}

type Entry = Omit<Service, 'category'>

const category = (name: string, entries: Entry[]): Service[] => entries.map((e) => ({ ...e, category: name }))

const LEARN = 'https://learn.microsoft.com/en-us'

export const SERVICES: Service[] = [
  ...category('Relational databases', [
    {
      id: 'azure-sql-database',
      name: 'Azure SQL Database',
      oneLiner: 'A fully managed (PaaS) relational database built on SQL Server.',
      url: `${LEARN}/azure/azure-sql/database/sql-database-paas-overview`,
      modules: [2, 3, 4],
    },
    {
      id: 'azure-sql-managed-instance',
      name: 'Azure SQL Managed Instance',
      oneLiner: 'A managed (PaaS) SQL Server instance with near-complete SQL Server compatibility, for moving existing databases.',
      url: `${LEARN}/azure/azure-sql/managed-instance/sql-managed-instance-paas-overview`,
      modules: [2, 3, 4],
    },
    {
      id: 'sql-server-on-azure-vms',
      name: 'SQL Server on Azure Virtual Machines',
      oneLiner: 'Full SQL Server on a virtual machine you manage (IaaS), for lift-and-shift and control of the operating system.',
      url: `${LEARN}/azure/azure-sql/virtual-machines/windows/sql-server-on-azure-vm-iaas-what-is-overview`,
      modules: [2, 3, 4],
    },
    {
      id: 'azure-database-for-postgresql',
      name: 'Azure Database for PostgreSQL',
      oneLiner: 'A managed (PaaS) service for the open-source PostgreSQL database.',
      url: `${LEARN}/azure/postgresql/flexible-server/overview`,
      modules: [2, 3, 4],
    },
    {
      id: 'azure-database-for-mysql',
      name: 'Azure Database for MySQL',
      oneLiner: 'A managed (PaaS) service for the open-source MySQL database, based on MySQL Community Edition.',
      url: `${LEARN}/azure/mysql/flexible-server/overview`,
      modules: [2, 3, 4],
    },
    {
      id: 'azure-database-migration-service',
      name: 'Azure Database Migration Service',
      oneLiner: 'Moves existing databases to Azure, for example from SQL Server to Azure SQL Managed Instance.',
      url: `${LEARN}/azure/dms/dms-overview`,
      modules: [4],
    },
  ]),
  ...category('Storage', [
    {
      id: 'azure-storage',
      name: 'Azure Storage',
      oneLiner: 'The storage account service that holds blob containers, file shares and tables.',
      url: `${LEARN}/azure/storage/`,
      modules: [2, 5],
    },
    {
      id: 'azure-blob-storage',
      name: 'Azure Blob Storage',
      oneLiner: 'Stores large amounts of unstructured data, such as images and files, as blobs in containers.',
      url: `${LEARN}/azure/storage/blobs/storage-blobs-overview`,
      modules: [5],
      featureOf: 'azure-storage',
    },
    {
      id: 'azure-data-lake-storage',
      name: 'Azure Data Lake Storage Gen2',
      oneLiner: 'Blob storage with a hierarchical namespace, used as a data lake for large-scale analytics.',
      url: `${LEARN}/azure/storage/blobs/data-lake-storage-introduction`,
      modules: [5, 7, 8],
      featureOf: 'azure-storage',
      status: { kind: 'note', text: 'The modules say "Gen2"; the docs now call it Azure Data Lake Storage.' },
    },
    {
      id: 'azure-files',
      name: 'Azure Files',
      oneLiner: 'File shares in the cloud that computers can mount over SMB or NFS.',
      url: `${LEARN}/azure/storage/files/storage-files-introduction`,
      modules: [5],
      featureOf: 'azure-storage',
    },
    {
      id: 'azure-table-storage',
      name: 'Azure Table storage',
      oneLiner: 'NoSQL key-value storage: rows identified by a partition key and a row key, with no relationships between tables.',
      url: `${LEARN}/azure/storage/tables/table-storage-overview`,
      modules: [2, 5, 6],
      featureOf: 'azure-storage',
      status: { kind: 'note', text: 'Microsoft calls Azure Cosmos DB for Table the newer service with the same concepts; Table storage remains available.' },
    },
    {
      id: 'azure-file-sync',
      name: 'Azure File Sync',
      oneLiner: 'Keeps cached copies of Azure Files shares on local servers in sync with the cloud.',
      url: `${LEARN}/azure/storage/file-sync/file-sync-introduction`,
      modules: [5],
    },
  ]),
  ...category('Azure Cosmos DB', [
    {
      id: 'azure-cosmos-db',
      name: 'Azure Cosmos DB',
      oneLiner: 'A fully managed, globally distributed NoSQL database with several APIs.',
      url: `${LEARN}/azure/cosmos-db/overview`,
      modules: [2, 6, 7],
    },
    {
      id: 'cosmos-db-nosql',
      name: 'Azure Cosmos DB for NoSQL',
      oneLiner: 'The native API: JSON documents queried with a SQL-like language.',
      url: `${LEARN}/azure/cosmos-db/nosql/`,
      modules: [6],
      featureOf: 'azure-cosmos-db',
      status: { kind: 'note', text: 'Previously called the SQL API.' },
    },
    {
      id: 'cosmos-db-mongodb',
      name: 'Azure Cosmos DB for MongoDB',
      oneLiner: 'Lets apps built for MongoDB use their drivers and query language (MQL).',
      url: `${LEARN}/azure/cosmos-db/mongodb/overview`,
      modules: [6],
      featureOf: 'azure-cosmos-db',
    },
    {
      id: 'cosmos-db-table',
      name: 'Azure Cosmos DB for Table',
      oneLiner: 'Key-value tables with partition and row keys, compatible with Azure Table storage.',
      url: `${LEARN}/azure/cosmos-db/table/overview`,
      modules: [5, 6],
      featureOf: 'azure-cosmos-db',
    },
    {
      id: 'cosmos-db-cassandra',
      name: 'Azure Cosmos DB for Apache Cassandra',
      oneLiner: 'A column-family store for apps written for Apache Cassandra, queried with CQL.',
      url: `${LEARN}/azure/cosmos-db/cassandra/overview`,
      modules: [6],
      featureOf: 'azure-cosmos-db',
    },
    {
      id: 'cosmos-db-gremlin',
      name: 'Azure Cosmos DB for Apache Gremlin',
      oneLiner: 'A graph database of vertices and edges, queried with Gremlin.',
      url: `${LEARN}/azure/cosmos-db/gremlin/overview`,
      modules: [6],
      featureOf: 'azure-cosmos-db',
    },
    {
      id: 'cosmos-db-postgresql',
      name: 'Azure Cosmos DB for PostgreSQL',
      oneLiner: 'Distributed PostgreSQL, a separate offering from the NoSQL APIs.',
      url: `${LEARN}/azure/cosmos-db/postgresql/introduction`,
      modules: [6],
      status: {
        kind: 'retiring',
        text: 'On a retirement path and no longer recommended for new projects; Microsoft points to Azure Database for PostgreSQL or Cosmos DB for NoSQL.',
      },
    },
  ]),
  ...category('Large-scale analytics', [
    {
      id: 'azure-data-factory',
      name: 'Azure Data Factory',
      oneLiner: 'Defines and schedules pipelines that move and transform data (ETL and ELT).',
      url: `${LEARN}/azure/data-factory/introduction`,
      modules: [2, 7],
      status: { kind: 'successor', text: 'Microsoft calls Data Factory in Microsoft Fabric its next generation.' },
    },
    {
      id: 'azure-databricks',
      name: 'Azure Databricks',
      oneLiner: 'A cloud analytics platform built on Apache Spark for data engineering and data science.',
      url: `${LEARN}/azure/databricks/introduction/`,
      modules: [1, 2, 7, 8],
    },
    {
      id: 'azure-synapse-analytics',
      name: 'Azure Synapse Analytics',
      oneLiner: 'An analytics service that combines data warehousing and big-data processing.',
      url: `${LEARN}/azure/synapse-analytics/overview-what-is`,
      modules: [],
      status: { kind: 'note', text: 'Listed in the study guide’s documentation links; the current DP-900T00 modules don’t name it.' },
    },
    {
      id: 'azure-data-explorer',
      name: 'Azure Data Explorer',
      oneLiner: 'A fully managed analytics platform for log and telemetry data.',
      url: `${LEARN}/azure/data-explorer/data-explorer-overview`,
      modules: [2],
    },
    {
      id: 'microsoft-purview',
      name: 'Microsoft Purview',
      oneLiner: 'Data governance, security and compliance across data sources, with a data map and lineage.',
      url: `${LEARN}/purview/purview`,
      modules: [1, 2],
    },
  ]),
  ...category('Microsoft Fabric', [
    {
      id: 'microsoft-fabric',
      name: 'Microsoft Fabric',
      oneLiner: 'A unified SaaS analytics platform: ingestion, engineering, warehousing, real-time analytics and Power BI in one workspace.',
      url: `${LEARN}/fabric/fundamentals/microsoft-fabric-overview`,
      modules: [1, 2, 5, 7, 8, 9],
    },
    {
      id: 'onelake',
      name: 'OneLake',
      oneLiner: 'The single data lake every Fabric tenant gets, which all Fabric workloads share.',
      url: `${LEARN}/fabric/onelake/onelake-overview`,
      modules: [2, 5, 7, 8, 9],
      featureOf: 'microsoft-fabric',
    },
    {
      id: 'fabric-lakehouse',
      name: 'Fabric Lakehouse',
      oneLiner: 'Files and Delta Lake tables in OneLake, queryable through a SQL analytics endpoint.',
      url: `${LEARN}/fabric/data-engineering/lakehouse-overview`,
      modules: [2, 7],
      featureOf: 'microsoft-fabric',
    },
    {
      id: 'fabric-warehouse',
      name: 'Fabric Warehouse',
      oneLiner: 'A managed relational data warehouse in Fabric, queried with T-SQL.',
      url: `${LEARN}/fabric/data-warehouse/data-warehousing`,
      modules: [2, 7],
      featureOf: 'microsoft-fabric',
    },
    {
      id: 'fabric-data-factory',
      name: 'Data Factory in Microsoft Fabric',
      oneLiner: 'Fabric’s pipelines and dataflows for ingesting and transforming data.',
      url: `${LEARN}/fabric/data-factory/data-factory-overview`,
      modules: [2, 7],
      featureOf: 'microsoft-fabric',
    },
    {
      id: 'fabric-mirroring',
      name: 'Mirroring in Microsoft Fabric',
      oneLiner: 'Keeps an up-to-date copy of an operational database, such as Azure SQL Database or Azure Cosmos DB, in OneLake.',
      url: `${LEARN}/fabric/mirroring/overview`,
      modules: [6, 7],
      featureOf: 'microsoft-fabric',
    },
    {
      id: 'onelake-shortcuts',
      name: 'OneLake shortcuts',
      oneLiner: 'Live references to data stored elsewhere, such as Azure Data Lake Storage Gen2 or Amazon S3, without copying it.',
      url: `${LEARN}/fabric/onelake/onelake-shortcuts`,
      modules: [7],
      featureOf: 'onelake',
    },
  ]),
  ...category('Real-time analytics', [
    {
      id: 'fabric-real-time-intelligence',
      name: 'Real-Time Intelligence',
      oneLiner: 'Fabric’s workload for ingesting, storing, analyzing and acting on streaming data.',
      url: `${LEARN}/fabric/real-time-intelligence/overview`,
      modules: [2, 7, 8],
      featureOf: 'microsoft-fabric',
    },
    {
      id: 'fabric-eventstream',
      name: 'Eventstream',
      oneLiner: 'Ingests, routes and transforms streaming events in Fabric.',
      url: `${LEARN}/fabric/real-time-intelligence/event-streams/overview`,
      modules: [7, 8],
      featureOf: 'fabric-real-time-intelligence',
    },
    {
      id: 'fabric-eventhouse',
      name: 'Eventhouse',
      oneLiner: 'A store for time-series and event data, holding KQL databases queried with Kusto Query Language.',
      url: `${LEARN}/fabric/real-time-intelligence/eventhouse`,
      modules: [7, 8],
      featureOf: 'fabric-real-time-intelligence',
    },
    {
      id: 'fabric-real-time-hub',
      name: 'Real-Time hub',
      oneLiner: 'A central catalog of the streaming data sources in a Fabric tenant.',
      url: `${LEARN}/fabric/real-time-hub/real-time-hub-overview`,
      modules: [8],
      featureOf: 'fabric-real-time-intelligence',
    },
    {
      id: 'fabric-activator',
      name: 'Activator',
      oneLiner: 'Watches data and triggers actions, such as alerts, when conditions are met.',
      url: `${LEARN}/fabric/real-time-intelligence/data-activator/activator-introduction`,
      modules: [8],
      featureOf: 'fabric-real-time-intelligence',
    },
    {
      id: 'fabric-real-time-dashboards',
      name: 'Real-Time Dashboards',
      oneLiner: 'Dashboards in Fabric that show streaming data as it arrives.',
      url: `${LEARN}/fabric/real-time-intelligence/dashboard-real-time-create`,
      modules: [8],
      featureOf: 'fabric-real-time-intelligence',
    },
    {
      id: 'azure-stream-analytics',
      name: 'Azure Stream Analytics',
      oneLiner: 'A PaaS service that runs stream-processing jobs over data as it arrives.',
      url: `${LEARN}/azure/stream-analytics/stream-analytics-introduction`,
      modules: [2, 8],
    },
    {
      id: 'azure-event-hubs',
      name: 'Azure Event Hubs',
      oneLiner: 'Takes in large streams of events, such as telemetry, for real-time processing.',
      url: `${LEARN}/azure/event-hubs/event-hubs-about`,
      modules: [7, 8],
    },
    {
      id: 'azure-iot-hub',
      name: 'Azure IoT Hub',
      oneLiner: 'Receives messages from connected devices, such as sensors, and is a common source for streaming pipelines.',
      url: `${LEARN}/azure/iot-hub/iot-concepts-and-iot-hub`,
      modules: [7, 8],
    },
  ]),
  ...category('Data visualization', [
    {
      id: 'power-bi',
      name: 'Power BI',
      oneLiner: 'Microsoft’s business intelligence tools for modeling data and building interactive reports and dashboards.',
      url: `${LEARN}/power-bi/fundamentals/power-bi-overview`,
      modules: [2, 7, 9],
    },
    {
      id: 'power-bi-desktop',
      name: 'Power BI Desktop',
      oneLiner: 'A free Windows application to connect to data, model it and build reports.',
      url: `${LEARN}/power-bi/fundamentals/desktop-getting-started`,
      modules: [9],
      featureOf: 'power-bi',
    },
    {
      id: 'power-bi-service',
      name: 'Power BI service',
      oneLiner: 'The cloud service for publishing, sharing and refreshing Power BI reports and dashboards.',
      url: `${LEARN}/training/modules/explore-fundamentals-data-visualization/2-power-bi`,
      modules: [9],
      featureOf: 'power-bi',
    },
  ]),
]

export const SERVICE_BY_ID = new Map(SERVICES.map((s) => [s.id, s]))
