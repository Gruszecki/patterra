// Cozy yarn palette. Keep colors literal so they can be stored in state,
// rendered inline, and serialized later (export to PNG/PDF).
export const YARN_PALETTE: string[] = [
  "#F4E4D7", // cream
  "#E8B7A6", // dusty rose
  "#D98B6F", // terracotta
  "#A86B4C", // warm caramel
  "#C9D6A8", // sage
  "#8FAE7C", // moss
  "#A7C4D9", // soft sky
  "#6F8FB0", // denim
  "#E8D27A", // butter
  "#B58BC9", // lavender
  "#3E3A36", // charcoal
  "#FAF7F2", // off-white
];

// Reserved "No stitch" value: a cell where no loop exists (shaping, custom
// garment outlines). Stored as a literal hex so unaware code still renders
// something sensible; aware renderers draw it as a hatched cell and skip it.
export const NO_STITCH = "#c9c2b8";
export const isNoStitch = (v: string | null | undefined): boolean =>
  !!v && v.toLowerCase() === NO_STITCH;
