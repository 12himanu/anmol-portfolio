import * as migration_20261201_125032_initial from './20261201_125032_initial';
import * as migration_20261201_130131_enquiries from './20261201_130131_enquiries';
import * as migration_20261201_164718_blob_object_key from './20261201_164718_blob_object_key';

export const migrations = [
  {
    up: migration_20261201_125032_initial.up,
    down: migration_20261201_125032_initial.down,
    name: '20261201_125032_initial',
  },
  {
    up: migration_20261201_130131_enquiries.up,
    down: migration_20261201_130131_enquiries.down,
    name: '20261201_130131_enquiries',
  },
  {
    up: migration_20261201_164718_blob_object_key.up,
    down: migration_20261201_164718_blob_object_key.down,
    name: '20261201_164718_blob_object_key'
  },
];
