import { Container, Title, Text, List, Accordion } from '@mantine/core';
import classes from './About.module.css';

export function About() {
  return (
    <Container className={classes.aboutContainer}>
      <div className={classes.aboutBox}>
        <Title order={1} className={classes.aboutTitle}>
          About AggieGrade
        </Title>
      </div>
      <div className={classes.aboutBox}>
        <Text size="lg" mb="xl">
          AggieGrade is a web application designed to help Texas A&M University students make informed decisions about their courses by providing historical grade distribution data and instructor performance metrics.
        </Text>

        <Title order={2} mb="md">FAQ</Title>
        <Accordion variant="separated" mb="xl">
          <Accordion.Item value="data-source">
            <Accordion.Control>
              <Text fw={700}>Where do you get this data?</Text>
            </Accordion.Control>
            <Accordion.Panel>
              <Text>
                Grade distribution data is provided by{' '}
                <a 
                  href="https://orec.tamu.edu/open-records/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={classes.link}
                >
                  A&M's Office of Open Records
                </a>{' '}
                under the {' '}
                <a 
                  href="https://orec.tamu.edu/wp-content/uploads/2020/08/OpenRecordsPIAPoster.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={classes.link}
                >
                  Texas Public Information Act
                </a>.
              </Text>
            </Accordion.Panel>
          </Accordion.Item>

          <Accordion.Item value="accuracy">
            <Accordion.Control>
              <Text fw={700}>Is this data accurate?</Text>
            </Accordion.Control>
            <Accordion.Panel>
              <Text>
                All data is provided directly from A&M's Office of Open Records and is 100% authentic. However, some data provided can have some missing data either due to exceptions, or it was not recorded (The data only includes undergraduate courses).
              </Text>
            </Accordion.Panel>
          </Accordion.Item>

          <Accordion.Item value="donate">
            <Accordion.Control>
              <Text fw={700}>Can I donate money?</Text>
            </Accordion.Control>
            <Accordion.Panel>
              <Text>
                If you'd like to support the project or show your appreciation, you can <a href="https://github.com/sponsors/BurtleBun" target="_blank" rel="noopener noreferrer" className={classes.link}>donate via GitHub Sponsors</a>.
              </Text>
            </Accordion.Panel>
          </Accordion.Item>

          <Accordion.Item value="affiliation">
            <Accordion.Control>
              <Text fw={700}>Is this website affiliated or in any way officially connected with Texas A&M?</Text>
            </Accordion.Control>
            <Accordion.Panel>
              <Text>
                No. This project was made to help my sister and other aggies have a good resource and tool to select courses.
              </Text>
            </Accordion.Panel>
          </Accordion.Item>
        </Accordion>

        <Title order={2} mb="md">Features</Title>
        <List mb="xl">
          <List.Item>
            <Text>
              <strong>Course & Instructor Search:</strong> Look up any course or instructor to view their historical grade distributions and performance metrics
            </Text>
          </List.Item>
          <List.Item>
            <Text>
              <strong>Historical Data:</strong> Access grade distribution data from 2012 to present
            </Text>
          </List.Item>
          <List.Item>
            <Text>
              <strong>Visual Analytics:</strong> Interactive charts and graphs showing grade trends over time
            </Text>
          </List.Item>
          <List.Item>
            <Text>
              <strong>Detailed Statistics:</strong> View average GPAs, drop rates, and section sizes for courses and instructors
            </Text>
          </List.Item>
        </List>

        <Title order={2} mb="md">Contact</Title>
        <Text>
          For questions, feedback, or bug reports, please visit the project repository on{' '}
          <a 
            href="https://github.com/aggiegrade" 
            target="_blank" 
            rel="noopener noreferrer"
            className={classes.link}
          >
            GitHub
          </a>.
        </Text>
      </div>
    </Container>
  );
}

export default About;