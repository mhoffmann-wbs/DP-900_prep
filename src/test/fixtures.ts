// One valid item per kind, for schema, quality and engine tests. Facts follow
// the DP-900T00 modules.
import type { Item } from '../content/schema'

const opt = (text: string, correct = false) => ({ text, correct, rationale: `Why "${text}" ${correct ? 'fits' : 'misses'}.` })

export const SINGLE: Extract<Item, { kind: 'single' }> = {
  id: '1.1-001',
  groupId: '1.1',
  kind: 'single',
  objectives: ['1.1.2'],
  stem: 'The Brightspoke rider app saves each rider’s preferences as a JSON document, and different riders have different fields. Which type of data is this?',
  options: [opt('Structured data'), opt('Semi-structured data', true), opt('Unstructured data'), opt('Tabular data')],
  explanation: 'JSON documents carry their own field names, and each document can have different fields, which makes them semi-structured.',
}

export const MULTI: Extract<Item, { kind: 'multi' }> = {
  id: '2.1-001',
  groupId: '2.1',
  kind: 'multi',
  objectives: ['2.1.3'],
  stem: 'Which SQL statements are data manipulation language (DML) statements? (Select TWO.)',
  select: 2,
  options: [opt('UPDATE', true), opt('INSERT', true), opt('CREATE'), opt('GRANT'), opt('DROP')],
  explanation: 'DML statements work with the rows in tables: SELECT, INSERT, UPDATE and DELETE. CREATE and DROP are DDL, and GRANT is DCL.',
}

export const YESNO: Extract<Item, { kind: 'yesno' }> = {
  id: '3.1-001',
  groupId: '3.1',
  kind: 'yesno',
  objectives: ['3.1.1', '3.1.2', '3.1.3'],
  services: ['azure-blob-storage', 'azure-files', 'azure-table-storage'],
  stem: 'For each of the following statements, select Yes if the statement is true. Otherwise, select No.',
  statements: [
    { text: 'A blob in the Archive access tier can be read immediately.', answer: false, rationale: 'An archived blob must be rehydrated first, which can take hours.' },
    { text: 'Azure Files shares can be mounted over the SMB protocol.', answer: true, rationale: 'Azure Files offers SMB and NFS file shares.' },
    { text: 'Azure Table storage enforces foreign keys between tables.', answer: false, rationale: 'Table storage is a key-value store with no relationships between tables.' },
  ],
  explanation: 'Archive is offline storage, Azure Files provides network file shares, and Table storage is NoSQL key-value storage.',
}

export const DROPDOWN: Extract<Item, { kind: 'dropdown' }> = {
  id: '2.1-002',
  groupId: '2.1',
  kind: 'dropdown',
  objectives: ['2.1.3'],
  stem: 'Complete the sentence.',
  template: 'To remove the rides table and its definition from the database, use a {{1}} statement, which is a {{2}} statement.',
  blanks: [
    { options: ['DROP', 'DELETE', 'REVOKE'], answer: 'DROP' },
    { options: ['data definition language (DDL)', 'data manipulation language (DML)', 'data control language (DCL)'], answer: 'data definition language (DDL)' },
  ],
  explanation: 'DROP removes the table itself and is DDL. DELETE only removes rows (DML), and REVOKE removes permissions (DCL).',
}

export const MATCH: Extract<Item, { kind: 'match' }> = {
  id: '3.2-001',
  groupId: '3.2',
  kind: 'match',
  objectives: ['3.2.2'],
  services: ['cosmos-db-mongodb', 'cosmos-db-gremlin', 'cosmos-db-cassandra'],
  stem: 'Match each Brightspoke workload to the Azure Cosmos DB API it should use.',
  pairs: [
    { target: 'An existing app that uses MongoDB drivers', value: 'Azure Cosmos DB for MongoDB' },
    { target: 'A graph of riders and the stations they travel between', value: 'Azure Cosmos DB for Apache Gremlin' },
    { target: 'An existing app that queries with CQL', value: 'Azure Cosmos DB for Apache Cassandra' },
  ],
  distractors: ['Azure Cosmos DB for Table'],
  explanation: 'Each API keeps the data model and query language its apps already use: MQL for MongoDB, Gremlin for graphs and CQL for Cassandra.',
}

export const ORDER: Extract<Item, { kind: 'order' }> = {
  id: '4.1-001',
  groupId: '4.1',
  kind: 'order',
  objectives: ['4.1.1'],
  stem: 'Brightspoke lands bike telemetry in a lakehouse that uses a medallion architecture. Put the layers in the order the data passes through them.',
  steps: ['Bronze: raw data as it arrived', 'Silver: cleaned and conformed data', 'Gold: business-ready, aggregated data'],
  explanation: 'Data lands raw in bronze, is cleaned in silver, and is shaped for reporting in gold.',
}

export const CASE: Extract<Item, { kind: 'case' }> = {
  id: '2.2-001',
  groupId: '2.2',
  kind: 'case',
  services: ['azure-sql-managed-instance', 'sql-server-on-azure-vms', 'azure-database-for-postgresql'],
  scenario: [
    { heading: 'Overview', body: 'Brightspoke is moving its on-premises databases to Azure.' },
    {
      heading: 'Existing environment',
      body: 'The billing system runs on SQL Server and uses instance-level features. A legacy depot app needs software installed on the database server’s operating system. The route planner uses PostgreSQL.',
    },
    { heading: 'Requirements', body: 'Minimize management effort wherever the apps allow it.' },
  ],
  parts: [
    {
      kind: 'single',
      objectives: ['2.2.1'],
      stem: 'Which service should host the billing database?',
      options: [opt('Azure SQL Managed Instance', true), opt('Azure SQL Database'), opt('SQL Server on Azure Virtual Machines'), opt('Azure Database for MySQL')],
      explanation: 'Managed Instance is a PaaS service with near-complete SQL Server compatibility, including instance-level features.',
    },
    {
      kind: 'single',
      objectives: ['2.2.1'],
      stem: 'Which service should host the depot app’s database?',
      options: [opt('SQL Server on Azure Virtual Machines', true), opt('Azure SQL Managed Instance'), opt('Azure SQL Database'), opt('Azure Cosmos DB')],
      explanation: 'Only a virtual machine (IaaS) gives access to the operating system.',
    },
    {
      kind: 'yesno',
      objectives: ['2.2.1', '2.2.2'],
      stem: 'For each of the following statements, select Yes if the statement is true. Otherwise, select No.',
      statements: [
        { text: 'Azure Database for PostgreSQL is a platform as a service (PaaS) offering.', answer: true, rationale: 'Azure manages the server for you.' },
        { text: 'SQL Server on Azure Virtual Machines is infrastructure as a service (IaaS).', answer: true, rationale: 'You manage the VM and SQL Server.' },
        { text: 'Azure SQL Database lets you install software on the host operating system.', answer: false, rationale: 'It is fully managed; the OS isn’t accessible.' },
      ],
      explanation: 'The open-source database services and Azure SQL Database are PaaS; SQL Server on a VM is IaaS.',
    },
  ],
}

export const FIXTURES: Item[] = [SINGLE, MULTI, YESNO, DROPDOWN, MATCH, ORDER, CASE]
