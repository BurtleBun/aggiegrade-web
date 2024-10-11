import { Switch, useMantineTheme, rem, Group } from '@mantine/core';
import { IconSun, IconMoonStars } from '@tabler/icons-react';
import { useMantineColorScheme } from '@mantine/core';
import { useEffect, useState } from 'react';
import classes from './ActionToggle.module.css';

export function ActionToggle() {
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const theme = useMantineTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null; // Prevent SSR mismatch

  const sunIcon = (
    <IconSun
      style={{ width: rem(16), height: rem(16) }}
      stroke={2.5}
      color={theme.colors.yellow[4]}
    />
  );

  const moonIcon = (
    <IconMoonStars
      style={{ width: rem(16), height: rem(16) }}
      stroke={2.5}
      color={theme.colors.blue[6]}
    />
  );

  const handleToggle = () => {
    setColorScheme(colorScheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <Group align="center" className={classes.switchWrapper}>
      <Switch
        size="md"
        color="dark.4"
        onLabel={sunIcon}
        offLabel={moonIcon}
        checked={colorScheme === 'dark'}
        onChange={handleToggle}
        classNames={{
          root: classes.switch,
          track: classes.track,
          thumb: classes.thumb,
        }}
        styles={(theme) => ({
          root: {
            cursor: 'pointer',
          },
          track: {
            backgroundColor: colorScheme === 'dark' ? theme.colors.dark[4] : theme.colors.gray[2],
            '&::before': {
              backgroundColor: colorScheme === 'dark' ? theme.colors.dark[3] : theme.white,
            },
            cursor: 'pointer',
          },
          thumb: {
            backgroundColor: theme.white,
            borderColor: colorScheme === 'dark' ? theme.colors.dark[4] : theme.colors.gray[3],
            borderWidth: '1px',
            borderStyle: 'solid',
            cursor: 'pointer',
          },
          input: {
            cursor: 'pointer',
          },
        })}
      />
    </Group>
  );
}
