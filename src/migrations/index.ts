import * as migration_20261213_095824_ilk_kurulum from './20261213_095824_ilk_kurulum';
import * as migration_20261213_111512_notion_entegrasyonu from './20261213_111512_notion_entegrasyonu';
import * as migration_20261213_163542_x_makale from './20261213_163542_x_makale';
import * as migration_20261213_173508_kurum_tarihce from './20261213_173508_kurum_tarihce';
import * as migration_20261213_183000_sabit_sayfalar from './20261213_183000_sabit_sayfalar';

export const migrations = [
  {
    up: migration_20261213_095824_ilk_kurulum.up,
    down: migration_20261213_095824_ilk_kurulum.down,
    name: '20261213_095824_ilk_kurulum',
  },
  {
    up: migration_20261213_111512_notion_entegrasyonu.up,
    down: migration_20261213_111512_notion_entegrasyonu.down,
    name: '20261213_111512_notion_entegrasyonu',
  },
  {
    up: migration_20261213_163542_x_makale.up,
    down: migration_20261213_163542_x_makale.down,
    name: '20261213_163542_x_makale',
  },
  {
    up: migration_20261213_173508_kurum_tarihce.up,
    down: migration_20261213_173508_kurum_tarihce.down,
    name: '20261213_173508_kurum_tarihce'
  },
  {
    up: migration_20261213_183000_sabit_sayfalar.up,
    down: migration_20261213_183000_sabit_sayfalar.down,
    name: '20261213_183000_sabit_sayfalar',
  },
];
