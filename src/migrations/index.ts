import * as migration_20261213_095824_ilk_kurulum from './20261213_095824_ilk_kurulum';
import * as migration_20261213_111512_notion_entegrasyonu from './20261213_111512_notion_entegrasyonu';

export const migrations = [
  {
    up: migration_20261213_095824_ilk_kurulum.up,
    down: migration_20261213_095824_ilk_kurulum.down,
    name: '20261213_095824_ilk_kurulum',
  },
  {
    up: migration_20261213_111512_notion_entegrasyonu.up,
    down: migration_20261213_111512_notion_entegrasyonu.down,
    name: '20261213_111512_notion_entegrasyonu'
  },
];
