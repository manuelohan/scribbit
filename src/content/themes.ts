import { themeColors, type ColorName } from '../design/tokens';

export type ThemeDef = {
  id: string;
  nameKey: string;
  /** World tile colour (v2 tokens). */
  tile: ColorName;
  accent: ColorName;
  /** Non-consumable that unlocks this theme. */
  productId: string;
  art: number;
};

/**
 * Launch themes, in home-screen order. A future pack (fairies, food, halloween,
 * christmas) is one entry here, one product id and a folder of lesson JSON.
 */
export const THEMES: ThemeDef[] = [
  { id: 'animals', art: require('../../assets/content/art/themes/animals.png') },
  { id: 'dinosaurs', art: require('../../assets/content/art/themes/dinosaurs.png') },
  { id: 'vehicles', art: require('../../assets/content/art/themes/vehicles.png') },
  { id: 'monsters', art: require('../../assets/content/art/themes/monsters.png') },
  { id: 'space', art: require('../../assets/content/art/themes/space.png') },
  { id: 'ocean', art: require('../../assets/content/art/themes/ocean.png') },
].map(({ id, art }) => ({
  id,
  art,
  nameKey: `theme.${id}`,
  tile: themeColors[id as keyof typeof themeColors].tile,
  accent: themeColors[id as keyof typeof themeColors].accent,
  productId: `click.flyme.scribbit.pack.${id}`,
}));

export const EVERYTHING_PRODUCT_ID = 'click.flyme.scribbit.everything';

export function themeById(id: string): ThemeDef | undefined {
  return THEMES.find((t) => t.id === id);
}
