"use client";
import {
  Title,
  Text,
  Anchor,
  Group,
  Badge,
  Card,
  SimpleGrid,
  Container,
  rem,
  useMantineTheme,
  Alert,
} from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';
import classes from './Welcome.module.css';
import Link from 'next/link';

const mockdata = [
  {
    "title": "Data",
    "description": "Explore data sets of instructors and courses from 2012. View trends and compare statistics over historical academic information.",
    "icon": "",
  },
  {
    "title": "Updates",
    "description": "Check out all previous and upcoming features, bug fixes, and upcoming plans to improve functionality.",
    "icon": "",
  }
];

export function Welcome() {
  const theme = useMantineTheme();

  const handleDataClick = () => {
    // Dispatch a custom event when "Data" is clicked
    const event = new CustomEvent('openSearchBar');
    window.dispatchEvent(event);
  };

  const features = mockdata.map((feature) => (
    <Card key={feature.title} shadow="md" radius="md" className={classes.card} padding="xl">
      <Text fz="lg" fw={500} className={classes.cardTitle} mt="md">
        {feature.title === "Data" ? (
          <span 
            onClick={handleDataClick}
            className={classes.clickableText}
          >
            Data
          </span>
        ) : feature.title === "Updates" ? (
          <span 
            onClick={() => window.location.href = "/changelog"}
            className={classes.clickableText}
          >
            Updates
          </span>
        ) : feature.title}
      </Text>
      <Text fz="sm" c="dimmed" mt="sm" className={classes.cardDesc}>
        {feature.description}
      </Text>
    </Card>
  ));
  return (
    <>
      <Title className={classes.title} ta="center" style={{ marginTop: '100px' }}>
        Welcome to{' '}
        <Text inherit variant="gradient" component="span" gradient={{ from: 'pink', to: 'yellow' }}>
          AggieGrade
        </Text>
      </Title>
      <Text c="dimmed" ta="center" size="lg" mx="auto" mt="xl">
        {' '}
        View and analyze grade distribution data for past Texas A&M University courses and instructors.
      </Text>

      <Container size="lg" py="xl">
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl" mt={50}>
          {features}
        </SimpleGrid>
        <Alert variant="filled" color="rgba(107, 20, 20, 1)" title="Disclaimer" icon={<IconInfoCircle />} style={{ marginTop: '20px' }}>
          Course data are only for UNDERGRADUATE courses.
        </Alert>
      </Container>
    </>
  );
}
