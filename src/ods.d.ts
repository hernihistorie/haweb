// The first sheet of a spreadsheet, see src/lib/vite/odsSheet.ts
declare module "*.ods?sheet" {
    import type { OdsSheet } from "$src/lib/vite/odsSheet";

    const sheet: OdsSheet;
    export default sheet;
}
