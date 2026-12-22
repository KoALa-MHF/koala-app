import { definePreset } from '@openng/optimus-ui-themes';
import Material from '@openng/optimus-ui-themes/material';

// Material preset with the indigo palette of the former mdc-light-indigo theme,
// so that the primary color of the app stays the same.
export const KoalaPreset = definePreset(Material, {
  semantic: {
    primary: {
      50: '#f5f6fb',
      100: '#d1d5ed',
      200: '#acb4df',
      300: '#8893d1',
      400: '#6372c3',
      500: '#3f51b5',
      600: '#36459a',
      700: '#2c397f',
      800: '#232d64',
      900: '#192048',
      950: '#10142d',
    },
  },
});
