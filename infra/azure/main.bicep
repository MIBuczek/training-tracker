@description('Azure region for the API, database, and virtual network.')
param location string = resourceGroup().location

@description('A globally unique name for the Azure Static Web App.')
param staticWebAppName string

@description('A globally unique name for the API web app.')
param apiAppName string

@description('A globally unique name for the PostgREST web app.')
param postgrestAppName string

@description('A globally unique name for the PostgreSQL server.')
param postgresServerName string

@description('PostgreSQL administrator login name.')
param postgresAdminLogin string = 'trainingadmin'

@secure()
@description('PostgreSQL administrator password. Use a secret and do not commit it.')
param postgresAdminPassword string

@secure()
@description('PostgreSQL connection URI for the dedicated PostgREST authenticator role.')
param postgrestDatabaseUrl string

@secure()
@description('Secret used by PostgREST to validate JWTs; use a random value of at least 32 characters.')
param postgrestJwtSecret string

@description('Name of the PostgreSQL database created for the application.')
param postgresDatabaseName string = 'trainingtracker'

var virtualNetworkName = '${apiAppName}-vnet'
var appServicePlanName = '${apiAppName}-plan'
var privateDnsZoneName = 'private.postgres.database.azure.com'
var postgresSubnetId = resourceId('Microsoft.Network/virtualNetworks/subnets', virtualNetworkName, 'postgres')
var appSubnetId = resourceId('Microsoft.Network/virtualNetworks/subnets', virtualNetworkName, 'appservice')

resource virtualNetwork 'Microsoft.Network/virtualNetworks@2024-05-01' = {
  name: virtualNetworkName
  location: location
  properties: {
    addressSpace: {
      addressPrefixes: [
        '10.20.0.0/16'
      ]
    }
    subnets: [
      {
        name: 'appservice'
        properties: {
          addressPrefix: '10.20.1.0/24'
          delegations: [
            {
              name: 'appservice-delegation'
              properties: {
                serviceName: 'Microsoft.Web/serverFarms'
              }
            }
          ]
        }
      }
      {
        name: 'postgres'
        properties: {
          addressPrefix: '10.20.2.0/24'
          delegations: [
            {
              name: 'postgres-delegation'
              properties: {
                serviceName: 'Microsoft.DBforPostgreSQL/flexibleServers'
              }
            }
          ]
        }
      }
    ]
  }
}

resource appServicePlan 'Microsoft.Web/serverfarms@2024-04-01' = {
  name: appServicePlanName
  location: location
  kind: 'linux'
  sku: {
    name: 'B1'
    tier: 'Basic'
    size: 'B1'
    capacity: 1
  }
  properties: {
    reserved: true
  }
}

resource apiApp 'Microsoft.Web/sites@2024-04-01' = {
  name: apiAppName
  location: location
  kind: 'app,linux'
  properties: {
    serverFarmId: appServicePlan.id
    httpsOnly: true
    siteConfig: {
      linuxFxVersion: 'NODE|24-lts'
      alwaysOn: true
      appCommandLine: 'node src/main.js'
      ftpsState: 'Disabled'
      httpLoggingEnabled: false
      appSettings: [
        {
          name: 'WEBSITE_RUN_FROM_PACKAGE'
          value: '1'
        }
        {
          name: 'WEBSITE_NODE_DEFAULT_VERSION'
          value: '~24'
        }
        {
          name: 'PGHOST'
          value: postgresServer.properties.fullyQualifiedDomainName
        }
        {
          name: 'PGPORT'
          value: '5432'
        }
        {
          name: 'PGDATABASE'
          value: postgresDatabaseName
        }
        {
          name: 'PGSSLMODE'
          value: 'require'
        }
      ]
    }
  }
  dependsOn: [
    virtualNetwork
  ]
}

resource appServiceVnetIntegration 'Microsoft.Web/sites/networkConfig@2024-04-01' = {
  parent: apiApp
  name: 'virtualNetwork'
  properties: {
    subnetResourceId: appSubnetId
    swiftSupported: true
  }
}

resource postgrestApp 'Microsoft.Web/sites@2024-04-01' = {
  name: postgrestAppName
  location: location
  kind: 'app,linux,container'
  properties: {
    serverFarmId: appServicePlan.id
    httpsOnly: true
    siteConfig: {
      linuxFxVersion: 'DOCKER|postgrest/postgrest:v12.2.12'
      alwaysOn: true
      ftpsState: 'Disabled'
      httpLoggingEnabled: false
      appSettings: [
        {
          name: 'WEBSITES_PORT'
          value: '3000'
        }
        {
          name: 'PGRST_SERVER_PORT'
          value: '3000'
        }
        {
          name: 'PGRST_DB_URI'
          value: postgrestDatabaseUrl
        }
        {
          name: 'PGRST_DB_SCHEMAS'
          value: 'api'
        }
        {
          name: 'PGRST_DB_ANON_ROLE'
          value: 'web_anon'
        }
        {
          name: 'PGRST_JWT_SECRET'
          value: postgrestJwtSecret
        }
      ]
    }
  }
  dependsOn: [
    virtualNetwork
    postgresDatabase
  ]
}

resource postgrestAppVnetIntegration 'Microsoft.Web/sites/networkConfig@2024-04-01' = {
  parent: postgrestApp
  name: 'virtualNetwork'
  properties: {
    subnetResourceId: appSubnetId
    swiftSupported: true
  }
}

resource privateDnsZone 'Microsoft.Network/privateDnsZones@2024-06-01' = {
  name: privateDnsZoneName
  location: 'global'
}

resource privateDnsLink 'Microsoft.Network/privateDnsZones/virtualNetworkLinks@2024-06-01' = {
  parent: privateDnsZone
  name: '${virtualNetworkName}-link'
  location: 'global'
  properties: {
    registrationEnabled: false
    virtualNetwork: {
      id: virtualNetwork.id
    }
  }
}

resource postgresServer 'Microsoft.DBforPostgreSQL/flexibleServers@2024-08-01' = {
  name: postgresServerName
  location: location
  sku: {
    name: 'Standard_B1ms'
    tier: 'Burstable'
  }
  properties: {
    version: '16'
    administratorLogin: postgresAdminLogin
    administratorLoginPassword: postgresAdminPassword
    storage: {
      storageSizeGB: 32
      autoGrow: 'Disabled'
    }
    backup: {
      backupRetentionDays: 7
      geoRedundantBackup: 'Disabled'
    }
    network: {
      publicNetworkAccess: 'Disabled'
      delegatedSubnetResourceId: postgresSubnetId
      privateDnsZoneArmResourceId: privateDnsZone.id
    }
    highAvailability: {
      mode: 'Disabled'
    }
  }
  dependsOn: [
    virtualNetwork
    privateDnsLink
  ]
}

resource postgresDatabase 'Microsoft.DBforPostgreSQL/flexibleServers/databases@2024-08-01' = {
  parent: postgresServer
  name: postgresDatabaseName
  properties: {
    charset: 'UTF8'
    collation: 'en_US.utf8'
  }
}

resource staticWebApp 'Microsoft.Web/staticSites@2022-03-01' = {
  name: staticWebAppName
  location: location
  sku: {
    name: 'Free'
    tier: 'Free'
  }
  properties: {
    repositoryUrl: ''
    branch: ''
    buildProperties: {
      appLocation: '/'
      outputLocation: 'dist/apps/web'
      apiLocation: ''
    }
  }
}

output apiUrl string = 'https://${apiApp.properties.defaultHostName}'
output postgrestUrl string = 'https://${postgrestApp.properties.defaultHostName}'
output webUrl string = 'https://${staticWebApp.properties.defaultHostname}'
output postgresHost string = postgresServer.properties.fullyQualifiedDomainName
