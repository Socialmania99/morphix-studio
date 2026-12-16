/* Shared device presets (CSS pixels) for the Workbench and the simulator page. */
(() => {
  const D = [
    {id: 'se', name: 'iPhone SE', w: 375, h: 667, kind: 'phone'}, {id: 'i15', name: 'iPhone 15', w: 393, h: 852, kind: 'phone'},
    {id: 'pixel', name: 'Pixel 8', w: 412, h: 915, kind: 'phone'}, {id: 'fold', name: 'Galaxy Fold (folded)', w: 280, h: 653, kind: 'phone'},
    {id: 'ipadm', name: 'iPad Mini', w: 768, h: 1024, kind: 'tablet'}, {id: 'ipadp', name: 'iPad Pro 11"', w: 834, h: 1194, kind: 'tablet'},
    {id: 'lap', name: 'Laptop', w: 1280, h: 800, kind: 'desktop'}, {id: 'hd', name: 'Desktop HD', w: 1440, h: 900, kind: 'desktop'}, {id: 'fhd', name: 'Desktop Full HD', w: 1920, h: 1080, kind: 'desktop'}];
  (typeof globalThis !== 'undefined' ? globalThis : window).MorphixDevices = D;
})();
