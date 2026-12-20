'use client';

import { useRouter } from 'next/navigation';
import React, { useEffect, useState, useRef } from 'react';
import { Autocomplete, Group, Burger, rem, Drawer, ScrollArea, Stack } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconSearch } from '@tabler/icons-react';
import { ActionToggle } from '../ActionToggle/ActionToggle';
import classes from './HeaderSearch.module.css';
import Link from 'next/link';

interface SubjectAndCourse {
  SubjectCode: string;
  Course: string;
}

interface HeaderSearchData {
  instructors: string[];
  subjectAndCourses: string[];
}

const CACHE_KEY = 'headerSearchData';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

// Shared across all HeaderSearch mounts so client-side navigation reuses one request
let headerSearchDataPromise: Promise<HeaderSearchData> | null = null;

function readCache(): HeaderSearchData | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { timestamp, data } = JSON.parse(raw);
    if (Date.now() - timestamp > CACHE_TTL_MS) return null;
    return data as HeaderSearchData;
  } catch {
    return null;
  }
}

function writeCache(data: HeaderSearchData) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data }));
  } catch {
    // Ignore storage errors (quota exceeded, private mode, etc.)
  }
}

function getHeaderSearchData(): Promise<HeaderSearchData> {
  if (headerSearchDataPromise) return headerSearchDataPromise;

  const cached = readCache();
  if (cached) {
    headerSearchDataPromise = Promise.resolve(cached);
    return headerSearchDataPromise;
  }

  headerSearchDataPromise = fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/header-search-data`)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .then((data: HeaderSearchData) => {
      writeCache(data);
      return data;
    })
    .catch((error) => {
      // Allow a retry on the next mount instead of caching the failure
      headerSearchDataPromise = null;
      throw error;
    });

  return headerSearchDataPromise;
}

const links = [
  { link: '/', label: 'Home' },
  { link: '/random', label: 'Random' },
  { link: '/about', label: 'About' },
  { link: '/changelog', label: 'Changelog' },
];

export function HeaderSearch() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [opened, { toggle, close }] = useDisclosure(false);
  const [instructorNames, setInstructorNames] = useState<string[]>([]);
  const [subjectAndCourses, setSubjectAndCourses] = useState<string[]>([]);
  const searchRef = useRef<HTMLInputElement>(null);

  const handleSearch = (item: string, group: string) => {
    setSearchTerm(item);

    // Route based on the group (Instructors or Courses)
    if (group === 'Instructors') {
      router.push(`/instructor?instructor=${encodeURIComponent(item)}`);
    } else {
      router.push(`/subject?query=${encodeURIComponent(item)}`);
    }
  };

  // Function to randomly select between instructors or courses
  const handleRandomSelection = () => {
    const allItems = [...subjectAndCourses, ...instructorNames];
    const randomItem = allItems[Math.floor(Math.random() * allItems.length)];

    // Determine whether the selected item is an instructor or a course
    const group = instructorNames.includes(randomItem) ? 'Instructors' : 'Courses';
    const url = group === 'Instructors'
      ? `/instructor?instructor=${encodeURIComponent(randomItem)}`
      : `/subject?query=${encodeURIComponent(randomItem)}`;

    // Use window.location.href to force a full page reload
    window.location.href = url;
  };

  const items = links.map((link) => (
    link.label === 'Random'
    ? <div 
        key={link.label} 
        className={classes.link} 
        onClick={handleRandomSelection}
        style={{ cursor: 'pointer' }}
      >
        {link.label}
      </div>
    : <Link href={link.link} key={link.label} className={classes.link}>{link.label}</Link>
  ));

  useEffect(() => {
    let cancelled = false;

    getHeaderSearchData()
      .then((data) => {
        if (cancelled) return;
        setInstructorNames(data.instructors);
        setSubjectAndCourses(data.subjectAndCourses);
      })
      .catch((error) => {
        console.error('Failed to fetch header search data:', error);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const drawerItems = links.map((link) => (
    link.label === 'Random'
    ? <div 
        key={link.label} 
        className={classes.drawerLink} 
        onClick={handleRandomSelection} 
        style={{ cursor: 'pointer' }}
      >
        {link.label}
      </div>
    : <Link href={link.link} key={link.label} className={classes.drawerLink}>
        {link.label}
      </Link>
  ));

  useEffect(() => {
    const handleOpenSearchBar = () => {
      if (searchRef.current) {
        searchRef.current.focus();
      }
    };

    window.addEventListener('openSearchBar', handleOpenSearchBar);

    return () => {
      window.removeEventListener('openSearchBar', handleOpenSearchBar);
    };
  }, []);

  return (
    <header className={classes.header}>
      <Burger
        opened={opened}
        onClick={toggle}
        className={classes.burger}
        size="sm"
        aria-label="Toggle menu"
        hiddenFrom="sm"
      />
      <div className={classes.inner}>
        
      <div className={classes.logoContainer}>
          <Link href="/" className={classes.logo}>
            <div>AggieGrade</div>
          </Link>
        </div>

        <Autocomplete
          ref={searchRef}
          className={classes.search}
          placeholder="Search for a Course/Instructor"
          leftSection={<IconSearch style={{ width: rem(16), height: rem(16) }} stroke={1.5} />}
          data={[
            {
              group: 'Courses',
              items: subjectAndCourses,
            },
            {
              group: 'Instructors',
              items: instructorNames,
            },
          ]}
          limit={4}
          maxDropdownHeight={500}
          comboboxProps={{ transitionProps: { transition: 'pop', duration: 200 } }}
          onOptionSubmit={(item) => {
            // Determine if the selected item is an instructor or a course
            const group = instructorNames.includes(item) ? 'Instructors' : 'Courses';
            handleSearch(item, group);
          }}
        />

        <Group className={classes.links} visibleFrom="sm">
          {items}
        </Group>
      </div>

      <Drawer
        opened={opened}
        onClose={close}
        size="100%"
        padding="md"
        title={<div className={classes.drawerTitle}>Menu</div>}
        hiddenFrom="sm"
        zIndex={1000000}
        className={classes.drawer}
      >
        <ScrollArea h={`calc(100vh - ${rem(80)})`} mx="-md">
          <Stack>
            {drawerItems}
          </Stack>
        </ScrollArea>
      </Drawer>
    </header>
  );
}
