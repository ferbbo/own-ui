// Main exports for @ownui/ui
//
// El agregador re-exporta **desde los paquetes**, no por ruta relativa
// (`./Button/src/Button`). Con rutas relativas, tsup compilaba el código de
// cada componente dentro de este bundle y el consumidor que instalara
// `@ownui/ui` + `@ownui/button` acababa con dos copias de `Loader`,
// `useDOMRef` y compañía (deuda G-11 del lote 3). Importando por especificador
// y declarando los `@ownui/*` como externos en `tsup.config.ts`, este paquete
// es lo que debe ser: un barril de unos pocos cientos de bytes.
//
// `export type *` (TS 5.0+) re-exporta sólo los tipos: mantiene la superficie
// pública de antes —el componente por defecto y sus tipos— sin arrastrar los
// hooks internos de cada paquete, que se siguen importando desde el suyo.

export { default as Button } from "@ownui/button";
export type * from "@ownui/button";

export { default as Dropdown } from "@ownui/dropdown";
export type * from "@ownui/dropdown";

export { default as Loader } from "@ownui/loader";
export type * from "@ownui/loader";

export { default as Input } from "@ownui/input";
export type * from "@ownui/input";

export { default as Checkbox, CheckboxGroup } from "@ownui/checkbox";
export type * from "@ownui/checkbox";

export { default as Radio, RadioGroup } from "@ownui/radio";
export type * from "@ownui/radio";

export { default as Switch } from "@ownui/switch";
export type * from "@ownui/switch";

export { default as Card } from "@ownui/card";
export type * from "@ownui/card";

export { default as Badge } from "@ownui/badge";
export type * from "@ownui/badge";

export { default as Avatar } from "@ownui/avatar";
export type * from "@ownui/avatar";
