import React from 'react';
import { 
  Paper, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Typography, 
  Box, 
  Chip,
  IconButton,
  Collapse,
  Button,
  useTheme,
  alpha
} from '@mui/material';
import { 
    KeyboardArrowDown as KeyboardArrowDownIcon, 
    KeyboardArrowUp as KeyboardArrowUpIcon,
    AutoFixHigh as AutoFixIcon,
    Science as ScienceIcon
} from '@mui/icons-material';
import type { TestFailure } from '../../services/dashboardService';
import { manageTestFailureIssue, type JiraIssue } from '../../services/jiraService';
import { BugReport as BugIcon, OpenInNew as OpenInNewIcon, Info as InfoIcon } from '@mui/icons-material';
import { CircularProgress, Tooltip } from '@mui/material';

interface RowProps {
  row: TestFailure;
}

function Row(props: RowProps) {
  const { row } = props;
  const [open, setOpen] = React.useState(false);
  const [jiraLoading, setJiraLoading] = React.useState(false);
  const [jiraIssue, setJiraIssue] = React.useState<JiraIssue | null>(null);
  const theme = useTheme();

  const handleCreateTicket = async () => {
    setJiraLoading(true);
    try {
        const result = await manageTestFailureIssue(row);
        setJiraIssue(result.issue);
    } catch (error) {
        console.error('Failed to create ticket', error);
    } finally {
        setJiraLoading(false);
    }
  };

  return (
    <React.Fragment>
      <TableRow 
        sx={{ 
            '& > *': { borderBottom: 'unset' },
            cursor: 'pointer',
            transition: 'background-color 0.2s',
            '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.04) },
            bgcolor: open ? alpha(theme.palette.primary.main, 0.02) : 'transparent',
        }}
        onClick={() => setOpen(!open)}
      >
        <TableCell>
          <IconButton
            aria-label="expand row"
            size="small"
            onClick={(e) => {
                e.stopPropagation();
                setOpen(!open);
            }}
          >
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell component="th" scope="row">
          <Typography variant="body2" fontWeight={600} color="textPrimary">
            {row.name}
          </Typography>
        </TableCell>
        <TableCell align="right">
            <Chip 
                label={`${row.failureRate}% Fail Rate`} 
                sx={{ 
                    bgcolor: row.failureRate > 20 ? alpha(theme.palette.error.main, 0.1) : alpha(theme.palette.warning.main, 0.1),
                    color: row.failureRate > 20 ? theme.palette.error.main : theme.palette.warning.main,
                    border: '1px solid',
                    borderColor: row.failureRate > 20 ? alpha(theme.palette.error.main, 0.2) : alpha(theme.palette.warning.main, 0.2),
                }}
                size="small" 
            />
        </TableCell>
        <TableCell align="right" sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>{row.lastRun}</TableCell>
        <TableCell align="right">
             <Chip 
              label={row.severity} 
              size="small" 
              sx={{ 
                  textTransform: 'uppercase', 
                  height: 24, 
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  bgcolor: row.severity === 'high' ? theme.palette.error.main : row.severity === 'medium' ? theme.palette.warning.main : theme.palette.info.main,
                  color: '#fff'
              }}
            />
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 2, p: 2, bgcolor: alpha(theme.palette.primary.main, 0.03), borderRadius: 3, border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}` }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                 <Box sx={{ p: 0.5, bgcolor: alpha(theme.palette.primary.main, 0.1), borderRadius: 1, mr: 1.5, display: 'flex' }}>
                    <AutoFixIcon color="primary" fontSize="small" />
                 </Box>
                <Typography variant="subtitle2" color="primary" fontWeight="bold">
                    AI Insight & Suggestion
                </Typography>
              </Box>
              <Typography variant="body2" color="textSecondary" sx={{ mb: 2, ml: 4.5 }}>
                {row.suggestion}
              </Typography>
              <Box sx={{ ml: 4.5, display: 'flex', gap: 2, alignItems: 'center' }}>
                <Button size="small" variant="contained" startIcon={<ScienceIcon fontSize="small" />}>
                    Apply Fix
                </Button>
                
                {jiraIssue ? (
                     <Chip 
                        icon={<BugIcon />} 
                        label={`${jiraIssue.key}: ${jiraIssue.fields.status.name}`} 
                        color="success" 
                        variant="outlined"
                        onClick={() => {}}
                        onDelete={() => {}}
                        deleteIcon={<OpenInNewIcon />}
                    />
                ) : (
                    <Button 
                        size="small" 
                        variant="outlined" 
                        color="secondary" 
                        startIcon={jiraLoading ? <CircularProgress size={16} color="inherit" /> : <BugIcon fontSize="small" />}
                        onClick={handleCreateTicket}
                        disabled={jiraLoading}
                    >
                        {jiraLoading ? 'Checking Jira...' : 'Create Ticket'}
                    </Button>
                )}
              </Box>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </React.Fragment>
  );
}

interface TestFailureTableProps {
  failures: TestFailure[];
}

export const TestFailureTable: React.FC<TestFailureTableProps> = ({ failures }) => {
  return (
    <Paper sx={{ width: '100%', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)' }}>
      <Box sx={{ p: 3, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <Typography variant="h6" component="div" fontWeight={700}>
          Failing Tests
        </Typography>
        <Tooltip title="Ensures that teams don’t miss any critical issues linked to failing tests, improving efficiency.">
          <Typography variant="body2" color="textSecondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, cursor: 'help', width: 'fit-content' }}>
            AI-detected patterns. Link failures to Jira for faster resolution.
            <InfoIcon fontSize="inherit" sx={{ opacity: 0.7 }} />
          </Typography>
        </Tooltip>
      </Box>
      <TableContainer sx={{ maxHeight: 440 }}>
        <Table stickyHeader aria-label="collapsible table">
          <TableHead>
            <TableRow>
              <TableCell sx={{ bgcolor: 'background.paper' }} />
              <TableCell sx={{ bgcolor: 'background.paper' }}>Test Name</TableCell>
              <TableCell align="right" sx={{ bgcolor: 'background.paper' }}>Statistics</TableCell>
              <TableCell align="right" sx={{ bgcolor: 'background.paper' }}>Last Run</TableCell>
              <TableCell align="right" sx={{ bgcolor: 'background.paper' }}>Severity</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {failures.length > 0 ? (
                failures.map((row) => (
                <Row key={row.id} row={row} />
                ))
            ) : (
                <TableRow>
                    <TableCell colSpan={5} align="center">
                        <Box sx={{ py: 3 }}>
                            <Typography variant="body2" color="textSecondary">
                                No test failures detected. Great job!
                            </Typography>
                        </Box>
                    </TableCell>
                </TableRow>
            )}
            
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
};
