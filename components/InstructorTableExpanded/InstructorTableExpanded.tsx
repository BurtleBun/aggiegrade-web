'use client';
import { Container, Title, Text, Loader, Button } from '@mantine/core';
import { LineChart } from '@mantine/charts';
import { useEffect, useState, useCallback } from 'react';
import '@mantine/charts/styles.css';
import { IconArrowLeft } from '@tabler/icons-react';
import Link from 'next/link';

interface InstructorTableExpandedProps {
  selectedInstructor: string;
}

interface InstructorData {
  Term: string;
  Instructor: string;
  SubjectCode: string;
  CourseNumber: string;
  Average_GPA: number;
}

export function InstructorTableExpanded({ selectedInstructor }: InstructorTableExpandedProps) {
  const [instructorData, setInstructorData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState<any[]>([]);
  const [hoveredCourse, setHoveredCourse] = useState<string | null>(null);

  const processChartData = useCallback((data: InstructorData[]) => {
    const termMap = new Map<string, { [course: string]: number[] }>();

    data.forEach((item) => {
      const term = item.Term;
      const course = `${item.SubjectCode} ${item.CourseNumber}`;
      
      if (!termMap.has(term)) {
        termMap.set(term, {});
      }
      const termData = termMap.get(term)!;
      
      if (!termData[course]) {
        termData[course] = [];
      }
      
      if (!isNaN(item.Average_GPA)) {
        termData[course].push(item.Average_GPA);
      }
    });

    const chartData = Array.from(termMap.entries()).map(([term, courses]) => {
      const result: { [key: string]: any } = { term };
      
      Object.entries(courses).forEach(([course, gpas]) => {
        const avgGPA = gpas.reduce((sum, gpa) => sum + gpa, 0) / gpas.length;
        result[course] = Number(avgGPA.toFixed(2));
      });
      
      return result;
    });

    return chartData.sort((a, b) => {
      const [aSemester, aYear] = a.term.split(' ');
      const [bSemester, bYear] = b.term.split(' ');

      if (aYear !== bYear) {
        return parseInt(aYear) - parseInt(bYear);
      }

      const semesterOrder = { SPRING: 0, SUMMER: 1, FALL: 2 };
      return semesterOrder[aSemester as keyof typeof semesterOrder] - 
             semesterOrder[bSemester as keyof typeof semesterOrder];
    });
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/instructor-detailed-sections?instructor=${encodeURIComponent(selectedInstructor)}`
        );
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        setInstructorData(data);
        const processedChartData = processChartData(data);
        setChartData(processedChartData);
      } catch (error) {
        console.error('Failed to fetch instructor data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (selectedInstructor) {
      fetchData();
    }
  }, [selectedInstructor, processChartData]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Loader size="lg" />
      </div>
    );
  }

  const getAllCourses = (data: any[]) => {
    const courses = new Set<string>();
    data.forEach(item => {
      Object.keys(item).forEach(key => {
        if (key !== 'term') courses.add(key);
      });
    });
    return Array.from(courses);
  };

  return (
    <Container size="100%" p="xl" style={{ maxWidth: '100%' }}>
      <Link 
        href={`/instructor?instructor=${encodeURIComponent(selectedInstructor)}`}
        style={{ textDecoration: 'none' }}
      >
        <Button
          leftSection={<IconArrowLeft size={14} />}
          variant="light"
          size="sm"
          mb="md"
        >
          Back to Instructor Details
        </Button>
      </Link>

      <Title order={2} style={{ marginBottom: '20px' }}>
        {selectedInstructor} - Average GPA over time by Course
      </Title>

      <LineChart
        h="70vh"
        w="100%"
        data={chartData}
        dataKey="term"
        xAxisLabel="Term"
        yAxisLabel="Average GPA"
        series={getAllCourses(chartData).map((course, index) => ({
          name: course,
          color: `var(--mantine-color-${['indigo', 'blue', 'teal', 'cyan', 'green', 'yellow', 'orange', 'red'][index % 8]}-6)`,
          opacity: hoveredCourse ? (hoveredCourse === course ? 1 : 0.2) : 1
        }))}
        tickLine="xy"
        yAxisProps={{ domain: [2, 4] }}
        withLegend
        curveType="linear"
        connectNulls
        tooltipAnimationDuration={200}
        legendProps={{
          verticalAlign: 'bottom',
          height: 300,
          wrapperStyle: { 
            paddingBottom: '20px',
            maxHeight: '100px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center'
          }
        }}
        styles={{
          root: { width: '100%' },
          legend: {
            marginTop: '2rem',
            marginBottom: '1rem'
          }
        }}
      />
    </Container>
  );
}
