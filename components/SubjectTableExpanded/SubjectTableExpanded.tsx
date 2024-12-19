'use client';
import { Container, Title, Text, Loader } from '@mantine/core';
import { LineChart } from '@mantine/charts';
import { useEffect, useState, useCallback } from 'react';
import '@mantine/charts/styles.css';

interface CourseData {
  term: string;
  instructorname: string;
  averagegpa: number;
  subjectcode: string;
  coursenumber: string;
}

interface SubjectTableExpandedProps {
  selectedQuery: string;
}

export function SubjectTableExpanded({ selectedQuery }: SubjectTableExpandedProps) {
  const [courseData, setCourseData] = useState<CourseData[]>([]);
  const [loading, setLoading] = useState(true);
  const [courseChartData, setCourseChartData] = useState<any[]>([]);
  const [hoveredInstructor, setHoveredInstructor] = useState<string | null>(null);

  const processChartData = useCallback((data: CourseData[]) => {
    const termMap = new Map<string, { [instructor: string]: number[] }>();

    data.forEach((item) => {
      if (!termMap.has(item.term)) {
        termMap.set(item.term, {});
      }
      const termData = termMap.get(item.term)!;
      if (!termData[item.instructorname]) {
        termData[item.instructorname] = [];
      }
      termData[item.instructorname].push(item.averagegpa);
    });

    const chartData = Array.from(termMap.entries()).map(([term, instructors]) => {
      const chartItem: any = { term };
      Object.entries(instructors).forEach(([instructor, gpas]) => {
        const avgGPA = gpas.reduce((sum, gpa) => sum + gpa, 0) / gpas.length;
        chartItem[instructor] = Number(avgGPA.toFixed(2));
      });
      return chartItem;
    });

    return chartData.sort((a, b) => {
      const [aSemester, aYear] = a.term.split(' ');
      const [bSemester, bYear] = b.term.split(' ');
      if (aYear !== bYear) return parseInt(aYear) - parseInt(bYear);
      const semesterOrder = { SPRING: 0, SUMMER: 1, FALL: 2 };
      return semesterOrder[aSemester as keyof typeof semesterOrder] - semesterOrder[bSemester as keyof typeof semesterOrder];
    });
  }, []);

  useEffect(() => {
    if (selectedQuery) {
      const fetchCourseData = async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/detailed-sections?search=${encodeURIComponent(selectedQuery)}`
          );
          if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
          const data = await response.json();

          const processedData = data.map((item: any) => ({
            term: item.Term || 'N/A',
            instructorname: item.Instructor || 'N/A',
            averagegpa: parseFloat(item.Average_GPA) || null,
            subjectcode: item.SubjectCode || 'N/A',
            coursenumber: item.CourseNumber || 'N/A',
          }));

          setCourseData(processedData);
          const chartData = processChartData(processedData);
          setCourseChartData(chartData);
        } catch (error) {
          console.error('Failed to fetch course data:', error);
        } finally {
          setLoading(false);
        }
      };

      fetchCourseData();
    }
  }, [selectedQuery, processChartData]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Loader size="lg" />
      </div>
    );
  }

  const allInstructors = getAllInstructors(courseChartData);

  return (
    <Container size="100%" p="xl" style={{ maxWidth: '100%' }}>
      <Title order={2} style={{ marginBottom: '20px' }}>
        {courseData.length > 0 
          ? `${courseData[0].subjectcode} ${courseData[0].coursenumber} - Average GPA over time by Instructor`
          : 'Loading...'}
      </Title>

      <LineChart
        h="100vh"
        w="100%"
        data={courseChartData}
        dataKey="term"
        xAxisLabel="Term"
        yAxisLabel="Average GPA"
        series={allInstructors.map((instructor, index) => ({
          name: instructor,
          color: `var(--mantine-color-${['indigo', 'blue', 'teal', 'cyan', 'green', 'yellow', 'orange', 'red'][index % 8]}-6)`,
          opacity: hoveredInstructor ? (hoveredInstructor === instructor ? 1 : 0.2) : 1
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
            maxHeight: '300px',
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

const getAllInstructors = (data: any[]) => {
  const instructors = new Set<string>();
  data.forEach((item) => {
    Object.keys(item).forEach((key) => {
      if (key !== 'term') instructors.add(key);
    });
  });
  return Array.from(instructors);
};
