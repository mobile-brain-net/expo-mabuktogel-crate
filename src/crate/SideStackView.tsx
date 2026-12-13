import { Canvas, Path, Rect, Skia, Text as SkiaText, matchFont } from '@shopify/react-native-skia';
import { Fragment } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

import { crateColors } from '../theme/crateColors';
import type { CrateItem } from './crateTypes';

const VIEW_HEIGHT = 480;

type BuiltPath = ReturnType<ReturnType<typeof Skia.PathBuilder.Make>['build']>;

function sidePath(draw: (builder: ReturnType<typeof Skia.PathBuilder.Make>) => void): BuiltPath {
  const builder = Skia.PathBuilder.Make();
  draw(builder);
  return builder.build();
}

function sideCrate(x: number, y: number, w: number, h: number, depth: number): BuiltPath {
  return sidePath((b) => {
    b.moveTo(x, y + h);
    b.lineTo(x, y);
    b.lineTo(x + w, y);
    b.lineTo(x + w + depth, y - depth * 0.55);
    b.lineTo(x + w + depth, y + h - depth * 0.55);
    b.lineTo(x + depth, y + h - depth * 0.55);
    b.close();
  });
}

type Props = {
  stackCrates: readonly CrateItem[];
  loadLimit: number;
  stackWeight: number;
  lineMarkedOver: boolean;
};

export function SideStackView({ stackCrates, loadLimit, stackWeight, lineMarkedOver }: Props) {
  const { width: screenWidth } = useWindowDimensions();
  const width = Math.max(320, screenWidth);
  const height = VIEW_HEIGHT;
  const unit = 3.2;
  const baseY = height - 48;
  const crateX = width * 0.28;
  const crateW = width * 0.34;
  const depth = 28;
  const lineY = baseY - loadLimit * unit;

  const fontFamily = Platform.select({ ios: 'Helvetica', default: 'sans-serif' }) ?? 'sans-serif';
  const weightFont = matchFont({ fontFamily, fontSize: 16, fontWeight: '700' });
  const labelFont = matchFont({ fontFamily, fontSize: 12, fontWeight: '600' });

  const boxes: { crate: CrateItem; x: number; y: number; w: number; h: number }[] = [];
  let cursor = baseY;
  for (const crate of stackCrates) {
    const h = 26 + crate.weight * 0.45;
    cursor -= h + 4;
    boxes.push({ crate, x: crateX, y: cursor, w: crateW, h });
  }

  return (
    <Canvas style={{ width, height }}>
      <Rect x={0} y={0} width={width} height={height} color={crateColors.field} />
      <Rect x={20} y={baseY} width={width - 40} height={12} color={crateColors.wood} />

      <Rect
        x={crateX - 16}
        y={lineY}
        width={crateW + depth + 40}
        height={3}
        color={lineMarkedOver ? crateColors.lineOver : crateColors.line}
      />
      {lineMarkedOver ? (
        <Rect
          x={crateX - 12}
          y={lineY - 1}
          width={crateW + depth + 32}
          height={2}
          color={crateColors.accent}
        />
      ) : null}

      {labelFont ? (
        <SkiaText
          x={crateX + crateW + depth + 18}
          y={lineY + 4}
          text={lineMarkedOver ? 'Marked over' : `Line ${loadLimit}`}
          font={labelFont}
          color={lineMarkedOver ? crateColors.accent : crateColors.line}
        />
      ) : null}

      {labelFont ? (
        <SkiaText
          x={24}
          y={28}
          text={`Side stack · ${stackWeight} on deck`}
          font={labelFont}
          color={crateColors.mark}
        />
      ) : null}

      {boxes.length === 0 && labelFont ? (
        <SkiaText
          x={crateX}
          y={baseY - 40}
          text="Stack is empty"
          font={labelFont}
          color={crateColors.warm}
        />
      ) : null}

      {boxes.map(({ crate, x, y, w, h }) => {
        const path = sideCrate(x, y, w, h, depth);
        return (
          <Fragment key={crate.id}>
            <Path path={path} color={crateColors.woodLight} style="fill" />
            <Path path={path} color={crateColors.wood} style="stroke" strokeWidth={1.5} />
            {weightFont ? (
              <SkiaText
                x={x + w * 0.35}
                y={y + h * 0.62}
                text={`${crate.weight}`}
                font={weightFont}
                color={crateColors.mark}
              />
            ) : null}
          </Fragment>
        );
      })}
    </Canvas>
  );
}
