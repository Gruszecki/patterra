import { describe, expect, it } from 'bun:test';
import { isLineTool, isGuidelineTool, isShapeTool } from './tools';
import { DICTIONARIES } from './i18n';

describe('Joined Lines tile', () => {
  it('treats both line tools as one tile and nothing else', () => {
    expect(isLineTool('guideline-solid')).toBe(true);
    expect(isLineTool('guideline-dashed')).toBe(true);
    for (const other of ['brush', 'eraser', 'fill', 'rectangle', 'circle', 'select', 'text', 'ruler']) {
      expect(isLineTool(other)).toBe(false);
    }
  });
  it('keeps the line tile out of the shapes tile while guidelines still work', () => {
    expect(isShapeTool('guideline-solid')).toBe(false);
    expect(isShapeTool('guideline-dashed')).toBe(false);
    expect(isGuidelineTool('guideline-solid')).toBe(true);
    expect(isGuidelineTool('guideline-dashed')).toBe(true);
  });
  it('names the tile in every supported language', () => {
    const tables = DICTIONARIES;
    for (const [lang, table] of Object.entries(tables)) {
      expect(typeof table.tools.lines).toBe('string');
      expect(table.tools.lines.length).toBeGreaterThan(0);
      expect(table.tools.lines).not.toBe(table.tools.guidelineSolid);
    }
  });
});
