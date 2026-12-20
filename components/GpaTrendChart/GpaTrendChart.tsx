'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button, Group, Text, UnstyledButton } from '@mantine/core';
import { LineChart } from '@mantine/charts';
import '@mantine/charts/styles.css';

interface GpaTrendChartProps {
  /** Rows sorted chronologically: { term, [seriesName]: gpa } */
  data: Record<string, any>[];
  /** What each line represents, used in the helper text (e.g. "instructors", "courses") */
  itemLabel: string;
}

const SERIES_COLORS = [
  'indigo', 'blue', 'teal', 'cyan', 'green', 'lime',
  'yellow', 'orange', 'red', 'pink', 'grape', 'violet',
];

const getSeriesColor = (index: number) =>
  `var(--mantine-color-${SERIES_COLORS[index % SERIES_COLORS.length]}-6)`;

/** Every series name in the data, alphabetically */
const getSeriesNames = (data: Record<string, any>[]) => {
  const names = new Set<string>();
  data.forEach((row) => {
    Object.keys(row).forEach((key) => {
      if (key !== 'term') names.add(key);
    });
  });
  return Array.from(names).sort((a, b) => a.localeCompare(b));
};

export function GpaTrendChart({ data, itemLabel }: GpaTrendChartProps) {
  const allSeries = useMemo(
    () => getSeriesNames(data).map((name, index) => ({ name, color: getSeriesColor(index) })),
    [data]
  );

  // Empty selection means "show everything"
  const [selected, setSelected] = useState<string[]>([]);
  const isFiltering = selected.length > 0;

  // Name whose bubble is being hovered; its line is highlighted and the rest are faded
  const [hovered, setHovered] = useState<string | null>(null);

  // Clear the filter when the underlying data changes (e.g. navigating to another course)
  useEffect(() => {
    setSelected([]);
    setHovered(null);
  }, [data]);

  const toggle = (name: string) => {
    setSelected((current) =>
      current.includes(name) ? current.filter((n) => n !== name) : [...current, name]
    );
  };

  // While filtering, hovering an unselected name previews its line too
  const shownSeries = isFiltering
    ? allSeries.filter((item) => selected.includes(item.name) || item.name === hovered)
    : allSeries;
  // Draw the hovered line last so it sits on top of the others
  const visibleSeries = hovered
    ? [
      ...shownSeries.filter((item) => item.name !== hovered),
      ...shownSeries.filter((item) => item.name === hovered),
    ]
    : shownSeries;

  const getLineProps = (item: { name: string }) => {
    if (!hovered) return {};
    if (item.name === hovered) return { strokeWidth: 4, strokeOpacity: 1 };
    return { strokeOpacity: 0.12, dot: false };
  };

  return (
    <div>
      <LineChart
        h={400}
        data={data}
        dataKey="term"
        xAxisLabel="Term"
        yAxisLabel="Average GPA"
        series={visibleSeries}
        lineProps={getLineProps}
        tickLine="xy"
        yAxisProps={{ domain: [2, 4] }}
        curveType="linear"
        connectNulls
        tooltipAnimationDuration={200}
        tooltipProps={{
          content: ({ payload, label }) => {
            if (!payload || payload.length === 0) return null;

            // Only the visible lines appear here. Highest GPA first.
            const sortedPayload = payload
              .filter((entry) => typeof entry.value === 'number')
              .sort((a, b) => Number(b.value) - Number(a.value));

            return (
              <div
                style={{
                  background: 'var(--mantine-color-body)',
                  padding: '6px',
                  border: '1px solid var(--mantine-color-default-border)',
                  borderRadius: '4px',
                }}
              >
                <div style={{ marginBottom: '4px' }}>{label}</div>
                {sortedPayload.map((entry) => (
                  <div
                    key={String(entry.name)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      color: entry.color,
                    }}
                  >
                    <span>●</span>
                    <span>
                      {entry.name}: {Number(entry.value).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            );
          },
        }}
      />

      <Group justify="center" gap="xs" mt="md">
        <Text size="sm" c="dimmed">
          {isFiltering
            ? `Showing ${selected.length} of ${allSeries.length} ${itemLabel}`
            : `Showing all ${allSeries.length} ${itemLabel}. Click names to compare specific ones.`}
        </Text>
        {isFiltering && (
          <Button size="compact-xs" variant="light" onClick={() => setSelected([])}>
            Show all
          </Button>
        )}
      </Group>

      <Group justify="center" gap={6} mt="xs" onMouseLeave={() => setHovered(null)}>
        {allSeries.map((item) => {
          const isSelected = selected.includes(item.name);
          const isDimmed = isFiltering && !isSelected;
          return (
            <UnstyledButton
              key={item.name}
              onClick={() => toggle(item.name)}
              onMouseEnter={() => setHovered(item.name)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(item.name)}
              onBlur={() => setHovered(null)}
              aria-pressed={isSelected}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '2px 10px',
                borderRadius: 999,
                border: `1px solid ${isSelected ? item.color : 'var(--mantine-color-default-border)'}`,
                backgroundColor: isSelected ? 'var(--mantine-color-default-hover)' : undefined,
                opacity: isDimmed && hovered !== item.name ? 0.45 : 1,
                transition: 'opacity 150ms ease',
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  backgroundColor: item.color,
                  flexShrink: 0,
                }}
              />
              <Text size="sm">{item.name}</Text>
            </UnstyledButton>
          );
        })}
      </Group>
    </div>
  );
}
