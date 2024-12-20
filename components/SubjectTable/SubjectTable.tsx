'use client';
import { Table, Loader, Text, Container, Title, Tooltip, Badge, Divider, Affix, Button, rem, Transition } from '@mantine/core';
import { AreaChart, LineChart, BarChart, DonutChart, PieChart } from '@mantine/charts';
import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import parse, { domToReact } from 'html-react-parser';
import '@mantine/charts/styles.css';
import { DataTable, type DataTableSortStatus } from 'mantine-datatable';
import sortBy from 'lodash/sortBy';
import { IconArrowUp, IconSearch } from '@tabler/icons-react';
import { useWindowScroll } from '@mantine/hooks';
import Link from 'next/link';

interface SubjectTableProps {
  selectedQuery: string | null;
}

// Define the data structure for each row
interface CourseData extends Record<string, unknown>{
  term: string;
  coursenumber: string;
  section: string;
  coursetitle: string;
  subjectcode: string;
  coursedescription: string;
  instructorname: string;
  totalstudents: number;
  credit: number;
  lechour: number;
  labhour: number;
  otherhour: number;
  a: number;
  b: number;
  c: number;
  d: number;
  f: number;
  q: number;
  i: number;
  s: number;
  u: number;
  x: number;
  averagegpa: number;
}

interface SectionInfo {
  term: string;
  section: string;
  instructor: string;
  averageGPA: number;
}

export function SubjectTable({ selectedQuery }: SubjectTableProps) {
  const searchParams = useSearchParams();
  const query = searchParams.get('query');
  const [courseData, setCourseData] = useState<CourseData[]>([]);
  const [loading, setLoading] = useState(true);
  const [courseChartData, setCourseChartData] = useState<any[]>([]);
  const [sectionInfos, setSectionInfos] = useState<SectionInfo[]>([]);
  const [courseInfo, setCourseInfo] = useState<any>(null);
  const [records, setRecords] = useState(courseData);

  const [sortStatus, setSortStatus] = useState<DataTableSortStatus>({
    columnAccessor: 'term',
    direction: 'asc',
  });

  const PAGE_SIZES = [10, 25, 50, 100];
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0]);
  const [page, setPage] = useState(1);

  const [scroll, scrollTo] = useWindowScroll();

  const [currentLegendPage, setCurrentLegendPage] = useState(1);
  const INSTRUCTORS_PER_PAGE = 25;

  const sortTerms = (a: string, b: string) => {
    const [aSemester, aYear] = a.split(' ');
    const [bSemester, bYear] = b.split(' ');

    if (aYear !== bYear) {
      return parseInt(aYear) - parseInt(bYear);
    }

    const semesterOrder = { SPRING: 0, SUMMER: 1, FALL: 2 };
    return (
      semesterOrder[aSemester as keyof typeof semesterOrder] -
      semesterOrder[bSemester as keyof typeof semesterOrder]
    );
  };

  useEffect(() => {
    const data = [...courseData];
    if (sortStatus.columnAccessor === 'term') {
      data.sort((a, b) => sortTerms(a.term, b.term));
    } else if (sortStatus.columnAccessor === 'instructorname') {
      data.sort((a, b) => a.instructorname.localeCompare(b.instructorname));
    } else {
      data.sort((a, b) => {
        const aValue = Number(a[sortStatus.columnAccessor as keyof CourseData]) || 0;
        const bValue = Number(b[sortStatus.columnAccessor as keyof CourseData]) || 0;
        return aValue - bValue;
      });
    }
    setRecords(sortStatus.direction === 'desc' ? data.reverse() : data);
  }, [sortStatus, courseData]);

  useEffect(() => {
    const from = (page - 1) * pageSize;
    const to = from + pageSize;
    setRecords(courseData.slice(from, to));
  }, [page, pageSize, courseData]);

  useEffect(() => {
    setPage(1);
  }, [pageSize]);

  // Memoize processChartData function
  const processChartData = useCallback((data: CourseData[]) => {
    const termMap = new Map<string, { [instructor: string]: number[] }>();

    // Group data by term and instructor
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

    // Calculate averages and format data for the chart
    const chartData = Array.from(termMap.entries()).map(([term, instructors]) => {
      const chartItem: any = { term };
      Object.entries(instructors).forEach(([instructor, gpas]) => {
        const avgGPA = gpas.reduce((sum, gpa) => sum + gpa, 0) / gpas.length;
        chartItem[instructor] = Number(avgGPA.toFixed(2));
      });
      return chartItem;
    });

    // Sort the chart data chronologically
    return chartData.sort((a, b) => {
      const [aSemester, aYear] = a.term.split(' ');
      const [bSemester, bYear] = b.term.split(' ');

      if (aYear !== bYear) {
        return parseInt(aYear) - parseInt(bYear);
      }

      const semesterOrder = { SPRING: 0, SUMMER: 1, FALL: 2 };
      return (
        semesterOrder[aSemester as keyof typeof semesterOrder] -
        semesterOrder[bSemester as keyof typeof semesterOrder]
      );
    });
  }, []);

  useEffect(() => {
    if (query) {
      const fetchCourseData = async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/detailed-sections?search=${encodeURIComponent(
              query
            )}`
          );
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          const data = await response.json();

          const processedData: CourseData[] = data.map((item: any) => ({
            term: item.Term || 'N/A',
            coursenumber: item.CourseNumber || 'N/A',
            section: item.Section || 'N/A',
            coursetitle: item.CourseTitle || 'N/A',
            subjectcode: item.SubjectCode || 'N/A',
            coursedescription: item.CourseDescription || 'N/A',
            instructorname: item.Instructor || 'N/A',
            totalstudents: item.TotalStudents || 0,
            credit: item.Credits || 0,
            lechour: item.LectureHours || 0,
            labhour: item.LabHours || 0,
            otherhour: item.OtherHours || 0,
            a: item.A || 0,
            b: item.B || 0,
            c: item.C || 0,
            d: item.D || 0,
            f: item.F || 0,
            q: item.DroppedWithdrawn || 0,
            i: item.Incomplete || 0,
            s: item.Satisfactory || 0,
            u: item.Unsatisfactory || 0,
            x: item.NoGrade || 0,
            averagegpa: parseFloat(item.Average_GPA) || null,
          }));

          setCourseData(processedData);

          // Create sectionInfos array
          const newSectionInfos: SectionInfo[] = processedData.map((item) => ({
            term: item.term,
            section: item.section,
            instructor: item.instructorname,
            averageGPA: item.averagegpa,
          }));
          setSectionInfos(newSectionInfos);
          // console.log('Section Infos:', sectionInfos); // Debugging

          // Process data for the chart
          const chartData = processChartData(processedData);
          setCourseChartData(chartData);
          // console.log('Chart data processed:', chartData); // Debugging
        } catch (error) {
          console.error('Failed to fetch course data:', error);
        } finally {
          setLoading(false);
        }
      };

      fetchCourseData();
    }
  }, [query, processChartData]);

  // Calculate average GPA and drop/withdraw rate
  const totalGPA = courseData.reduce((sum, item) => sum + item.averagegpa * item.totalstudents, 0);
  const totalStudents = courseData.reduce((sum, item) => sum + item.totalstudents, 0);
  const averageGPA = totalStudents ? (totalGPA / totalStudents).toFixed(2) : 'N/A';

  const totalDroppedWithdrawn = courseData.reduce((sum, item) => sum + item.q, 0);
  const dropWithdrawRate = totalStudents
    ? ((totalDroppedWithdrawn / totalStudents) * 100).toFixed(2)
    : 'N/A';

  // Calculate basic information
  const terms = courseData.map((item) => item.term);
  const sortedTerms = terms.sort((a, b) => {
    const [aSemester, aYear] = a.split(' ');
    const [bSemester, bYear] = b.split(' ');

    if (aYear !== bYear) {
      return parseInt(aYear) - parseInt(bYear);
    }

    const semesterOrder = { SPRING: 0, SUMMER: 1, FALL: 2 };
    return (
      semesterOrder[aSemester as keyof typeof semesterOrder] -
      semesterOrder[bSemester as keyof typeof semesterOrder]
    );
  });
  const earliestRecord = sortedTerms.length ? sortedTerms[0] : 'N/A';
  const latestRecord = sortedTerms.length ? sortedTerms[sortedTerms.length - 1] : 'N/A';
  const instructors = new Set(courseData.map((item) => item.instructorname));
  const numberOfInstructors = instructors.size;
  const numberOfSections = courseData.length;
  const averageStudentsPerSection = numberOfSections
    ? Math.ceil(totalStudents / numberOfSections)
    : 'N/A';

  // New useEffect to log courseChartData when it changes
  useEffect(() => {
    // console.log('courseChartData updated:', courseChartData); // Debugging
  }, [courseChartData]);

  // console.log('SubjectTable rendering, courseChartData length:', courseChartData.length); // Debugging

  if (loading) {
    return (
      <div>
        <Loader size="lg" />
        <Text>Loading course data...</Text>
      </div>
    );
  }

  // Aggregate student grades for the DonutChart
  const gradeCounts = courseData.reduce(
    (acc, item) => {
      acc.a += item.a;
      acc.b += item.b;
      acc.c += item.c;
      acc.d += item.d;
      acc.f += item.f;
      acc.q += item.q;
      acc.i += item.i;
      acc.s += item.s;
      acc.u += item.u;
      acc.x += item.x;
      return acc;
    },
    { a: 0, b: 0, c: 0, d: 0, f: 0, q: 0, i: 0, s: 0, u: 0, x: 0 }
  );

  const donutChartData = [
    { name: 'A', value: gradeCounts.a, color: 'green' },
    { name: 'B', value: gradeCounts.b, color: 'blue' },
    { name: 'C', value: gradeCounts.c, color: 'yellow' },
    { name: 'D', value: gradeCounts.d, color: 'orange' },
    { name: 'F', value: gradeCounts.f, color: 'red' },
    { name: 'Dropped/Withdrawn', value: gradeCounts.q, color: 'gray' },
    { name: 'Incomplete', value: gradeCounts.i, color: 'purple' },
    { name: 'Satisfactory', value: gradeCounts.s, color: 'teal' },
    { name: 'Unsatisfactory', value: gradeCounts.u, color: 'pink' },
    { name: 'No Grade', value: gradeCounts.x, color: 'brown' },
  ];

  // Map course data to rows
  const rows = courseData.map((item, index) => (
    <Table.Tr key={index}>
      <React.Fragment>
        <Table.Td>{item.term.trim()}</Table.Td>
        <Table.Td>{item.section.trim()}</Table.Td>
        <Table.Td>{item.instructorname.trim()}</Table.Td>
        <Table.Td>{item.totalstudents}</Table.Td>
        <Table.Td>{item.a}</Table.Td>
        <Table.Td>{item.b}</Table.Td>
        <Table.Td>{item.c}</Table.Td>
        <Table.Td>{item.d}</Table.Td>
        <Table.Td>{item.f}</Table.Td>
        <Table.Td>{item.q}</Table.Td>
        <Table.Td>{item.i}</Table.Td>
        <Table.Td>{item.s}</Table.Td>
        <Table.Td>{item.u}</Table.Td>
        <Table.Td>{item.x}</Table.Td>
        <Table.Td>{item.averagegpa}</Table.Td>
      </React.Fragment>
    </Table.Tr>
  ));

  const allInstructors = getAllInstructors(courseChartData);
  const paginatedInstructors = allInstructors.slice(
    (currentLegendPage - 1) * INSTRUCTORS_PER_PAGE,
    currentLegendPage * INSTRUCTORS_PER_PAGE
  );

  return (
    // Displaying Section Title
    <Container size="lg" style={{ marginTop: '20px' }}>
        <Title order={1} style={{ marginBottom: '5px', marginTop: '0px' }}>
          {courseData.length > 0 
            ? `${courseData[0].subjectcode} ${courseData[0].coursenumber} - ${courseData[0].coursetitle}`
            : 'Loading...'}
        </Title>

        <Tooltip
          label="Grade Point Average"
          position="bottom"
          offset={5}
          transitionProps={{ transition: 'fade-down', duration: 300 }}
        >
          <Badge color="blue" size="lg" style={{ marginRight: '10px' }}>
            {averageGPA} GPA
          </Badge>
        </Tooltip>
        <Tooltip
          label="Drop/Withdraw Rate"
          position="bottom"
          offset={5}
          transitionProps={{ transition: 'fade-down', duration: 300 }}
        >
          <Badge color="red" size="lg">{dropWithdrawRate}% D/W</Badge>
        </Tooltip>


        <Text mt="md" style={{ whiteSpace: 'pre-wrap' }}>
          {courseData.length > 0 ? courseData[0].coursedescription : ''}
        </Text>

        <Divider my="md" size={8} label="Basic Information" />
        <div>
          <Text>Earliest Record: {earliestRecord}</Text>
          <Text>Latest Record: {latestRecord}</Text>
          <Text># of Instructors: {numberOfInstructors}</Text>
          <Text># of Sections: {numberOfSections}</Text>
          <Text>Average # of Students per Section: {averageStudentsPerSection}</Text>
        </div>

        <div>
        <Divider my="md" size={8} label="Data" />
            <Title order={4} style={{ marginBottom: '20px' }}>
              Average GPA over time by Instructor
            </Title>
            <div style={{ marginBottom: '30px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <LineChart
                    xAxisLabel="Term"
                    yAxisLabel="Average GPA"
                    h={400}
                    data={courseChartData}
                    dataKey="term"
                    series={paginatedInstructors.map((instructor, index) => ({
                      name: instructor,
                      color: `var(--mantine-color-${['indigo', 'blue', 'teal', 'cyan', 'green', 'yellow', 'orange', 'red'][index % 8]}-6)`,
                    }))}
                    tickLine="xy"
                    yAxisProps={{ domain: [2, 4] }}
                    withLegend
                    curveType="linear"
                    connectNulls
                    tooltipAnimationDuration={200}
                    tooltipProps={{
                      content: ({ payload, label }) => {
                        if (!payload || payload.length === 0) return null;
                        
                        // Sort payload by numeric value in descending order
                        const sortedPayload = [...payload].sort((a, b) => {
                          const aValue = typeof a.value === 'number' ? a.value : 0;
                          const bValue = typeof b.value === 'number' ? b.value : 0;
                          return bValue - aValue;
                        });
                        
                        return (
                          <div style={{ 
                            background: 'var(--mantine-color-body)', 
                            padding: '6px',
                            border: '1px solid var(--mantine-color-default-border)',
                            borderRadius: '4px'
                          }}>
                            <div style={{ marginBottom: '4px' }}>{label}</div>
                            {sortedPayload.map((entry, index) => (
                              <div key={index} style={{ 
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                color: entry.color 
                              }}>
                                <span>●</span>
                                <span>{entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(2) : 'N/A'}</span>
                              </div>
                            ))}
                          </div>
                        );
                      }
                    }}
                    legendProps={{
                      verticalAlign: 'bottom',
                      height: 100,
                      wrapperStyle: { 
                        paddingBottom: '20px',
                        maxHeight: '150px',
                        overflowY: 'auto',
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'center'
                      }
                    }}
                  />
                </div>
                
                <Tooltip 
                  label="View full chart"
                  position="left"
                  transitionProps={{ transition: 'fade-right', duration: 300 }}
                >
                  <Link 
                    href={`/course-chart/${query}`}
                    style={{
                      backgroundColor: 'var(--mantine-color-blue-6)',
                      padding: '8px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      color: 'white',
                      height: 'fit-content',
                      transition: 'transform 0.2s ease'
                    }}
                  >
                    <IconSearch size={20} />
                  </Link>
                </Tooltip>
              </div>
              <div style={{ 
                display: 'flex',
                justifyContent: 'center',
                gap: '10px',
                marginBottom: '50px',
                marginTop: '-10px'
              }}>
                <Button
                  size="xs"
                  variant="light"
                  disabled={currentLegendPage === 1}
                  onClick={() => setCurrentLegendPage(prev => Math.max(1, prev - 1))}
                >
                  Previous
                </Button>
                <Text size="sm" style={{ alignSelf: 'center' }}>
                  Page {currentLegendPage} of {Math.ceil(allInstructors.length / INSTRUCTORS_PER_PAGE)}
                </Text>
                <Button
                  size="xs"
                  variant="light"
                  disabled={currentLegendPage >= Math.ceil(allInstructors.length / INSTRUCTORS_PER_PAGE)}
                  onClick={() => setCurrentLegendPage(prev => prev + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>

          <div>
            <Divider my="md" size={8} label="Grade Distribution" />
            <div style={{ 
              width: '100%', 
              height: '40px', 
              display: 'flex',
              borderRadius: '4px',
              overflow: 'hidden'
            }}>
              {[
                { grade: 'A', count: gradeCounts.a, color: 'var(--mantine-color-green-6)' },
                { grade: 'B', count: gradeCounts.b, color: 'var(--mantine-color-blue-6)' },
                { grade: 'C', count: gradeCounts.c, color: 'var(--mantine-color-yellow-6)' },
                { grade: 'D', count: gradeCounts.d, color: 'var(--mantine-color-orange-6)' },
                { grade: 'F', count: gradeCounts.f, color: 'var(--mantine-color-red-6)' },
                { grade: 'Q', count: gradeCounts.q, color: 'var(--mantine-color-gray-6)' },
                { grade: 'I', count: gradeCounts.i, color: 'var(--mantine-color-violet-6)' },
                { grade: 'S', count: gradeCounts.s, color: 'var(--mantine-color-teal-6)' },
                { grade: 'U', count: gradeCounts.u, color: 'var(--mantine-color-pink-6)' },
                { grade: 'X', count: gradeCounts.x, color: 'var(--mantine-color-white)' }
              ].filter(grade => grade.count > 0)
                .map(grade => {
                  const percentage = (grade.count / totalStudents) * 100;
                  return (
                    <Tooltip 
                      key={grade.grade} 
                      label={`${grade.grade}: ${grade.count} (${percentage.toFixed(1)}%)`}
                      transitionProps={{ transition: 'fade-up', duration: 300 }}
                    >
                      <div 
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: grade.color,
                          transition: 'width 0.3s ease',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: '14px',
                          fontWeight: 'bold',
                          textShadow: '1px 1px 2px rgba(0,0,0,0.5)'
                        }}
                      >
                        {percentage > 3 ? grade.grade : ''}
                      </div>
                    </Tooltip>
                  );
                })}
            </div>
            
            <div style={{ marginBottom: '20px', marginTop: '10px', textAlign: 'center', fontWeight: 'bold' }}>
              <Text>
                <span style={{ color: 'var(--mantine-color-green-6)', fontWeight: 'bold' }}>A: {gradeCounts.a}</span>&nbsp;|&nbsp;
                <span style={{ color: 'var(--mantine-color-blue-6)', fontWeight: 'bold' }}>B: {gradeCounts.b}</span>&nbsp;|&nbsp;
                <span style={{ color: 'var(--mantine-color-yellow-6)', fontWeight: 'bold' }}>C: {gradeCounts.c}</span>&nbsp;|&nbsp;
                <span style={{ color: 'var(--mantine-color-orange-6)', fontWeight: 'bold' }}>D: {gradeCounts.d}</span>&nbsp;|&nbsp;
                <span style={{ color: 'var(--mantine-color-red-6)', fontWeight: 'bold' }}>F: {gradeCounts.f}</span>&nbsp;|&nbsp;
                <span style={{ color: 'var(--mantine-color-gray-6)', fontWeight: 'bold' }}>Drop/Withdraw: {gradeCounts.q}</span>&nbsp;|&nbsp;
                <span style={{ color: 'var(--mantine-color-violet-6)', fontWeight: 'bold' }}>Incomplete: {gradeCounts.i}</span>&nbsp;|&nbsp;
                <span style={{ color: 'var(--mantine-color-teal-6)', fontWeight: 'bold' }}>Satisfactory: {gradeCounts.s}</span>&nbsp;|&nbsp;
                <span style={{ color: 'var(--mantine-color-pink-6)', fontWeight: 'bold' }}>Unsatisfactory: {gradeCounts.u}</span>&nbsp;|&nbsp;
                <span style={{ color: 'var(--mantine-color-white)', fontWeight: 'bold' }}>No Grade: {gradeCounts.x}</span>
              </Text>
            </div>
          </div>


      <DataTable
        columns={[
          { 
            accessor: 'term', 
            title: (
              <Tooltip 
                label="Academic Semester"
                transitionProps={{ transition: 'fade-up', duration: 300 }}
              >
                <span>Term</span>
              </Tooltip>
            ),
            sortable: true 
          },
          { 
            accessor: 'section',
            title: (
              <Tooltip 
                label="Course Section Number"
                transitionProps={{ transition: 'fade-up', duration: 300 }}
              >
                <span>Section</span>
              </Tooltip>
            ), 
            sortable: true 
          },
          { 
            accessor: 'instructorname',
            title: (
              <Tooltip 
                label="Professor Teaching the Section"
                transitionProps={{ transition: 'fade-up', duration: 300 }}
              >
                <span>Instructor</span>
              </Tooltip>
            ), 
            sortable: true 
          },
          { 
            accessor: 'totalstudents',
            title: (
              <Tooltip 
                label="Students Enrolled"
                transitionProps={{ transition: 'fade-up', duration: 300 }}
              >
                <span># Enrolled</span>
              </Tooltip>
            ), 
            sortable: true 
          },
          { 
            accessor: 'a', 
            title: (
              <Tooltip 
                label="A Grades"
                transitionProps={{ transition: 'fade-up', duration: 300 }}
              >
                <span>A</span>
              </Tooltip>
            ), 
            sortable: true 
          },
          { 
            accessor: 'b', 
            title: (
              <Tooltip 
                label="B Grades"
                transitionProps={{ transition: 'fade-up', duration: 300 }}
              >
                <span>B</span>
              </Tooltip>
            ), 
            sortable: true 
          },
          { 
            accessor: 'c', 
            title: (
              <Tooltip 
                label="C Grades"
                transitionProps={{ transition: 'fade-up', duration: 300 }}
              >
                <span>C</span>
              </Tooltip>
            ), 
            sortable: true 
          },
          { 
            accessor: 'd', 
            title: (
              <Tooltip 
                label="D Grades"
                transitionProps={{ transition: 'fade-up', duration: 300 }}
              >
                <span>D</span>
              </Tooltip>
            ), 
            sortable: true 
          },
          { 
            accessor: 'f', 
            title: (
              <Tooltip 
                label="F Grades"
                transitionProps={{ transition: 'fade-up', duration: 300 }}
              >
                <span>F</span>
              </Tooltip>
            ), 
            sortable: true 
          },
          { 
            accessor: 'q', 
            title: (
              <Tooltip 
                label="Drops/Withdrawals"
                transitionProps={{ transition: 'fade-up', duration: 300 }}
              >
                <span>Q</span>
              </Tooltip>
            ), 
            sortable: true 
          },
          { 
            accessor: 'i', 
            title: (
              <Tooltip 
                label="Incomplete Grades"
                transitionProps={{ transition: 'fade-up', duration: 300 }}
              >
                <span>I</span>
              </Tooltip>
            ), 
            sortable: true 
          },
          { 
            accessor: 's', 
            title: (
              <Tooltip 
                label="Satisfactory Grades"
                transitionProps={{ transition: 'fade-up', duration: 300 }}
              >
                <span>S</span>
              </Tooltip>
            ), 
            sortable: true 
          },
          { 
            accessor: 'u', 
            title: (
              <Tooltip 
                label="Unsatisfactory Grades"
                transitionProps={{ transition: 'fade-up', duration: 300 }}
              >
                <span>U</span>
              </Tooltip>
            ), 
            sortable: true 
          },
          { 
            accessor: 'x', 
            title: (
              <Tooltip 
                label="No Grades Assigned"
                transitionProps={{ transition: 'fade-up', duration: 300 }}
              >
                <span>X</span>
              </Tooltip>
            ), 
            sortable: true 
          },
          { 
            accessor: 'averagegpa', 
            title: (
              <Tooltip 
                label="Average GPA for the Section"
                transitionProps={{ transition: 'fade-up', duration: 300 }}
              >
                <span>Average GPA</span>
              </Tooltip>
            ), 
            sortable: true 
          },
        ]}
        sortStatus={sortStatus}
        onSortStatusChange={setSortStatus}
        records={records}
        striped
        highlightOnHover
        withTableBorder
        withColumnBorders
        borderRadius="sm"
        verticalAlign="center"
        totalRecords={courseData.length}
        recordsPerPage={pageSize}
        page={page}
        onPageChange={(p) => setPage(p)}
        recordsPerPageOptions={PAGE_SIZES}
        onRecordsPerPageChange={setPageSize}
        paginationText={({ from, to, totalRecords }) => `${from}-${to} of ${totalRecords} sections`}
        paginationSize="md"
      />

      <Affix position={{ bottom: rem(15), right: rem(25) }}>
        <Transition transition="slide-up" mounted={scroll.y > 300}>
          {(transitionStyles) => (
            <Button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              p="xs"
              style={transitionStyles}
            >
              <IconArrowUp size={18} />
            </Button>
          )}
        </Transition>
      </Affix>

      <Link 
        href={`/course-chart/${query}`} 
        style={{ 
          position: 'absolute', 
          top: 10, 
          right: 10, 
          zIndex: 1,
          // ... rest of the styles
        }}
        title="View full chart"
      >
      </Link>
    </Container>
  );
}

// Move this function outside of useCallback
const getAllInstructors = (data: any[]) => {
  const instructors = new Set<string>();
  data.forEach((item) => {
    Object.keys(item).forEach((key) => {
      if (key !== 'term') instructors.add(key);
    });
  });
  return Array.from(instructors);
};