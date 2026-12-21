import Slider from '@react-native-community/slider';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { withUniwind } from 'uniwind';

import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

const UNRATED_POSITION = 5;

const StyledSlider = withUniwind(Slider);

type IntensitySliderProps = {
  accessibilityLabel: string;
  value: number | undefined;
  onChange: (value: number) => void;
  marker?: number;
};

export function IntensitySlider({
  accessibilityLabel,
  value,
  onChange,
  marker,
}: IntensitySliderProps) {
  const rated = value !== undefined;
  const set = (next: number) => onChange(Math.round(next));
  const showMarker = marker !== undefined && marker !== value;

  return (
    <View className="flex-row items-center gap-2.5">
      <Text className="min-w-[18px] text-center text-caption tabular-nums text-muted-foreground">
        0
      </Text>
      <View className="h-11 flex-1">
        <StyledSlider
          accessibilityLabel={accessibilityLabel}
          className={cn('h-11 w-full', !rated && 'opacity-55')}
          minimumValue={0}
          maximumValue={10}
          step={1}
          value={value ?? UNRATED_POSITION}
          onValueChange={set}
          // Toucher le curseur au milieu sans le bouger ne déclenche pas onValueChange.
          onSlidingComplete={set}
          minimumTrackTintColorClassName={rated ? 'accent-primary' : 'accent-muted'}
          maximumTrackTintColorClassName="accent-muted"
        />
        {showMarker && (
          // Le slider natif ne dessine pas de repère : on le superpose à la piste, entre les centres extrêmes du curseur.
          <View className="pointer-events-none absolute left-3.5 right-3.5 top-[15px] z-10 h-3.5">
            <View
              className="absolute -ml-px h-full w-0.5 rounded-full bg-muted-foreground"
              style={{ left: `${marker * 10}%` }}
            />
          </View>
        )}
      </View>
      <Text className="min-w-[18px] text-center text-caption tabular-nums text-muted-foreground">
        10
      </Text>
    </View>
  );
}

type IntensityRowProps = IntensitySliderProps & { label: string; children: ReactNode };

export function IntensityRow({ label, children, ...slider }: IntensityRowProps) {
  return (
    <View className="gap-0.5 border-t border-border pb-3 pt-2">
      <View className="min-h-11 flex-row items-center gap-2.5">
        <Text className="flex-1 font-semibold">{label}</Text>
        {children}
      </View>
      <IntensitySlider {...slider} />
    </View>
  );
}

export function IntensityValue({ value }: { value: number | undefined }) {
  if (value === undefined) {
    return <Text className="text-subheadline text-muted-foreground">À évaluer</Text>;
  }
  return (
    <View className="flex-row items-baseline gap-0.5">
      <Text className="text-value font-semibold tabular-nums text-primary-text">{value}</Text>
      <Text className="text-subheadline text-muted-foreground">/10</Text>
    </View>
  );
}
