import { Canvas, Path, Rect, Skia, Text as SkiaText, matchFont } from '@shopify/react-native-skia';
import { Platform, StyleSheet, useWindowDimensions } from 'react-native';

import { crateColors } from '../theme/crateColors';
import type { CrateItem } from './crateTypes';

const BOARD_HEIGHT = 420;

type BuiltPath = ReturnType<ReturnType<typeof Skia.PathBuilder.Make>['build']>;

function cratePath(draw: (builder: ReturnType<typeof Skia.PathBuilder.Make>) => void): BuiltPath {
  const builder = Skia.PathBuilder.Make();
  draw(builder);
  return builder.build();
}

function letterMPath(x: number, y: number, size: number): BuiltPath {
  const sx = (u: number) => x + (u / 100) * size;
  const sy = (u: number) => y + (u / 100) * size;
  return cratePath((b) => {
    b.moveTo(sx(8), sy(92));
    b.lineTo(sx(8), sy(8));
    b.lineTo(sx(28), sy(8));
    b.lineTo(sx(50), sy(52));
    b.lineTo(sx(72), sy(8));
    b.lineTo(sx(92), sy(8));
    b.lineTo(sx(92), sy(92));
    b.lineTo(sx(74), sy(92));
    b.lineTo(sx(74), sy(40));
    b.lineTo(sx(56), sy(78));
    b.lineTo(sx(44), sy(78));
    b.lineTo(sx(26), sy(40));
    b.lineTo(sx(26), sy(92));
    b.close();
  });
}

function boxPath(x: number, y: number, w: number, h: number): BuiltPath {
  return cratePath((b) => {
    b.moveTo(x, y + h);
    b.lineTo(x, y + 6);
    b.lineTo(x + 6, y);
    b.lineTo(x + w - 6, y);
    b.lineTo(x + w, y + 6);
    b.lineTo(x + w, y + h);
    b.close();
  });
}

type Props = {
  floorCrates: readonly CrateItem[];
  stackCrates: readonly CrateItem[];
  loadLimit: number;
  stackWeight: number;
  lineMarkedOver: boolean;
  selectedId: string | null;
};

export function DeckBoard({
  floorCrates,
  stackCrates,
  loadLimit,
  stackWeight,
  lineMarkedOver,
  selectedId,
}: Props) {
  const { width: screenWidth } = useWindowDimensions();
  const width = Math.max(320, screenWidth);
  const height = BOARD_HEIGHT;

  const deckLeft = 24;
  const deckRight = width - 24;
  const deckWidth = deckRight - deckLeft;
  const floorY = height - 36;
  const stackBaseX = deckLeft + deckWidth * 0.62;
  const stackBaseW = deckWidth * 0.32;
  const unit = 2.4;
  const lineY = floorY - loadLimit * unit;

  const fontFamily = Platform.select({ ios: 'Helvetica', default: 'sans-serif' }) ?? 'sans-serif';
  const weightFont = matchFont({ fontFamily, fontSize: 13, fontWeight: '700' });
  const smallFont = matchFont({ fontFamily, fontSize: 11, fontWeight: '600' });

  const floorBoxes = floorCrates.map((crate, index) => {
    const cols = Math.min(5, Math.max(1, floorCrates.length));
    const col = index % cols;
    const row = Math.floor(index / cols);
    const boxW = Math.min(56, (deckWidth * 0.52) / cols - 6);
    const boxH = 28 + crate.weight * 0.35;
    const x = deckLeft + 8 + col * (boxW + 8);
    const y = floorY - 8 - boxH - row * (boxH + 10);
    return { crate, x, y, boxW, boxH, selected: crate.id === selectedId };
  });

  const stackBoxes = stackCrates.map((crate, index) => {
    const boxW = stackBaseW - 8;
    const boxH = 22 + crate.weight * 0.32;
    let y = floorY - 8;
    for (let i = 0; i < index; i += 1) {
      y -= 22 + stackCrates[i].weight * 0.32 + 3;
    }
    y -= boxH;
    const x = stackBaseX + 4;
    return { crate, x, y, boxW, boxH };
  });

  const loadFillH = Math.min(stackWeight, loadLimit) * unit;
  const overFillH = Math.max(0, stackWeight - loadLimit) * unit;

  const letter = letterMPath(deckLeft + 4, 10, 28);

  return (
    <Canvas style={{ width, height }}>
      <Rect x={0} y={0} width={width} height={height} color={crateColors.field} />
      <Path path={letter} color={crateColors.mark} style="fill" opacity={0.55} />

      {/* Deck plank */}
      <Rect x={deckLeft} y={floorY} width={deckWidth} height={14} color={crateColors.wood} />
      <Rect x={deckLeft} y={floorY + 4} width={deckWidth} height={3} color={crateColors.woodLight} />

      {/* Load fill under the line */}
      <Rect
        x={stackBaseX}
        y={floorY - loadFillH}
        width={stackBaseW}
        height={loadFillH}
        color="rgba(224,112,32,0.18)"
      />
      {overFillH > 0 ? (
        <Rect
          x={stackBaseX}
          y={lineY - overFillH}
          width={stackBaseW}
          height={overFillH}
          color="rgba(196,30,58,0.35)"
        />
      ) : null}

      {/* Load line */}
      <Rect
        x={stackBaseX - 10}
        y={lineY}
        width={stackBaseW + 20}
        height={3}
        color={lineMarkedOver ? crateColors.lineOver : crateColors.line}
      />
      {lineMarkedOver ? (
        <>
          <Rect x={stackBaseX - 4} y={lineY - 8} width={2} height={18} color={crateColors.lineOver} />
          <Rect
            x={stackBaseX + stackBaseW + 2}
            y={lineY - 8}
            width={2}
            height={18}
            color={crateColors.lineOver}
          />
          <Rect
            x={stackBaseX - 6}
            y={lineY - 1}
            width={stackBaseW + 16}
            height={2}
            color={crateColors.lineOver}
          />
        </>
      ) : null}

      {smallFont ? (
        <SkiaText
          x={stackBaseX - 8}
          y={lineY - 8}
          text={lineMarkedOver ? `Line ${loadLimit} — marked over` : `Load line ${loadLimit}`}
          font={smallFont}
          color={lineMarkedOver ? crateColors.accent : crateColors.line}
        />
      ) : null}

      {stackBoxes.map(({ crate, x, y, boxW, boxH }) => (
        <CrateBox
          key={`stack-${crate.id}`}
          x={x}
          y={y}
          w={boxW}
          h={boxH}
          weight={crate.weight}
          selected={false}
          font={weightFont}
        />
      ))}

      {floorBoxes.map(({ crate, x, y, boxW, boxH, selected }) => (
        <CrateBox
          key={`floor-${crate.id}`}
          x={x}
          y={y}
          w={boxW}
          h={boxH}
          weight={crate.weight}
          selected={selected}
          font={weightFont}
        />
      ))}
    </Canvas>
  );
}

function CrateBox({
  x,
  y,
  w,
  h,
  weight,
  selected,
  font,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  weight: number;
  selected: boolean;
  font: ReturnType<typeof matchFont>;
}) {
  const path = boxPath(x, y, w, h);
  return (
    <>
      <Path path={path} color={selected ? crateColors.warm : crateColors.woodLight} style="fill" />
      <Path
        path={path}
        color={selected ? crateColors.mark : crateColors.wood}
        style="stroke"
        strokeWidth={selected ? 2.5 : 1.5}
      />
      <Rect x={x + 6} y={y + h * 0.35} width={w - 12} height={2} color={crateColors.wood} />
      {font ? (
        <SkiaText
          x={x + w / 2 - (weight >= 10 ? 10 : 5)}
          y={y + h * 0.62}
          text={`${weight}`}
          font={font}
          color={crateColors.mark}
        />
      ) : null}
    </>
  );
}

export const deckBoardStyles = StyleSheet.create({
  wrap: {
    width: '100%',
    height: BOARD_HEIGHT,
  },
});
