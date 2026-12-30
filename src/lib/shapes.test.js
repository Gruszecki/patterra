import { describe, expect, it } from 'bun:test';
import { drawShape, paintRectangle, moveRectangle, resizeRectangle, shapeContains, shapePaints } from './rectangle';
import { HistoryStore } from './history-store';
const base = Array.from({length:24}, () => Array(30).fill(null));
const circle = {kind:'circle',x:2,y:2,width:9,height:9,color:'#ff0000',filled:true};
describe('Circle and oval shapes', () => {
  it('draws a filled oval in the selected color by default', () => {
    const oval=drawShape('circle',2,2,10,6,30,24,'#ff0000',false);
    expect(oval).toEqual({...circle,height:5});
    const grid=paintRectangle(base,oval);
    expect(grid[4][6]).toBe('#ff0000');
    expect(grid[2][2]).toBe(null);
    expect(grid[2][6]).toBe('#ff0000');
  });
  it('Alt draws a visible circle with rectangular chart cells and stays in bounds', () => {
    const shape=drawShape('circle',2,2,7,4,30,24,'red',true,1.5);
    expect(shape.width).toBe(6);expect(shape.height).toBe(9);
    const bounded=drawShape('circle',1,1,0,0,30,24,'red',true,1.5);
    expect(bounded.x).toBe(1);expect(bounded.y).toBe(0);
    expect(bounded.width*1.5-bounded.height).toBeLessThanOrEqual(1.5);
  });
  it('keeps tiny and narrow ellipses usable, connected and symmetric', () => {
    for(const [w,h] of [[1,1],[1,15],[2,20],[20,2],[9,9],[10,10],[20,9]]){
      const shape={...circle,width:w,height:h};const cells=[];
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const inside=shapeContains(shape,2+x,2+y);
        expect(inside).toBe(shapeContains(shape,2+w-1-x,2+y));
        expect(inside).toBe(shapeContains(shape,2+x,2+h-1-y));
        if(inside)cells.push([x,y]);
      }
      expect(cells.length).toBeGreaterThan(0);
      const visited=new Set();const pending=[cells[0]];const allowed=new Set(cells.map(([x,y])=>`${x},${y}`));
      while(pending.length){const [x,y]=pending.pop();const key=`${x},${y}`;if(visited.has(key))continue;visited.add(key);
        for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const k=`${x+dx},${y+dy}`;if(allowed.has(k)&&!visited.has(k))pending.push([x+dx,y+dy]);}}
      expect(visited.size).toBe(cells.length);
    }
  });
  it('outline paints only boundary cells and preserves the interior', () => {
    const underlying=base.map(r=>r.slice());underlying[6][6]='#0000ff';
    const outline={...circle,filled:false};const grid=paintRectangle(underlying,outline);
    expect(grid[6][6]).toBe('#0000ff');expect(grid[2][6]).toBe('#ff0000');
    expect(shapePaints(outline,6,6)).toBe(false);
  });
  it('keeps a one-cell outline connected around circles and ovals', () => {
    for (const [width,height] of [[9,9],[10,10],[20,9],[2,20]]) {
      const shape={...circle,width,height,filled:false};
      const cells=new Set();
      for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(shapePaints(shape,x+2,y+2))cells.add(`${x},${y}`);
      expect(cells.size).toBeGreaterThan(0);
      const visited=new Set();const pending=[cells.values().next().value];
      while(pending.length){const key=pending.pop();if(visited.has(key))continue;visited.add(key);const [x,y]=key.split(',').map(Number);
        for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const next=`${x+dx},${y+dy}`;if(cells.has(next)&&!visited.has(next))pending.push(next);}}
      expect(visited.size).toBe(cells.size);
      if(width>2&&height>2)expect(shapePaints(shape,2+Math.floor(width/2),2+Math.floor(height/2))).toBe(false);
    }
  });
  it('moves and shrinks using the original underlying layer without remnants', () => {
    const underlying=base.map(r=>r.slice());underlying[6][6]='#0000ff';
    const moved=moveRectangle(circle,15,10,30,24);
    expect(paintRectangle(underlying,moved)[6][6]).toBe('#0000ff');
    const shrunk=resizeRectangle(circle,'se',-5,-5,30,24,false);
    expect(shrunk).toEqual({...circle,width:4,height:4});
    expect(paintRectangle(underlying,shrunk)[6][6]).toBe('#0000ff');
    expect(moveRectangle(circle,99,99,30,24)).toEqual({...circle,x:21,y:15});
  });
  it('free resize makes an oval, Alt retains existing proportions', () => {
    const oval={...circle,width:6,height:9};
    expect(resizeRectangle(oval,'se',6,0,30,24,false)).toEqual({...oval,width:12});
    expect(resizeRectangle(oval,'se',6,0,30,24,true)).toEqual({...oval,width:12,height:18});
  });
  it('undo and redo drawing, fill, movement, resize and removal one action at a time', () => {
    const store=new HistoryStore({colors:base,rectangle:null});
    const stages=[circle,{...circle,filled:false},moveRectangle({...circle,filled:false},10,2,30,24),resizeRectangle(moveRectangle(circle,10,2,30,24),'se',-4,-4,30,24,false)];
    for(const shape of stages)store.commit({colors:paintRectangle(base,shape),rectangle:{shape,base}});
    store.commit({colors:base,rectangle:null});
    for(const shape of stages.toReversed()){store.undo();expect(store.getState().rectangle.shape).toEqual(shape);expect(store.getState().colors).toEqual(paintRectangle(base,shape));}
    store.undo();expect(store.getState().colors).toEqual(base);
    for(const shape of stages){store.redo();expect(store.getState().rectangle.shape).toEqual(shape);}
    store.redo();expect(store.getState().colors).toEqual(base);
  });
});
