"use client";
import { useEffect, useState } from 'react';
import { Anchor, Group, ActionIcon, rem, Text } from '@mantine/core';
import { IconBrandGithub } from '@tabler/icons-react';
import { ActionToggle } from '../ActionToggle/ActionToggle';
import classes from '../Footer/Footer.module.css';

const links = [
  { link: '/', label: '' },
  // { link: '/', label: 'Privacy' },
  // { link: '/', label: 'Blog' },
  // { link: '/', label: 'Store' },
  // { link: '/', label: 'Careers' },
];

export function Footer() {

  const items = links.map((link) => (
    <Anchor
      className={classes.linkItem}
      c="dimmed"
      key={link.label}
      href={link.link}
      lh={1}
      onClick={(event) => event.preventDefault()}
      size="sm"
    >
      {link.label}
    </Anchor>
  ));

  return (
    <div className={classes.footer}>
      <div className={classes.inner}>
        <Text size="md" fw={700}>
            aggiegrade/web
        </Text>

        <Group className={classes.links}>
            Version 1.1.1
            {items}
        </Group>

        <Group gap="xs" justify="flex-end" wrap="nowrap">
          <ActionToggle />
          <a href="https://github.com/aggiegrade/aggiegrade-web" target="_blank" rel="noopener noreferrer">
            <ActionIcon size="lg" variant="default" radius="xl" style={{ marginRight: rem(75) }}>
              <IconBrandGithub style={{ width: rem(18), height: rem(18) }} stroke={1.5} />
            </ActionIcon>
          </a>
        </Group>
      </div>
    </div>
  );
}