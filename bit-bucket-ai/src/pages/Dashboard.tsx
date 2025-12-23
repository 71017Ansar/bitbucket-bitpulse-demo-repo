import React, { useState, useCallback, useEffect } from 'react';
import {
  Box,
  Grid,
  Typography,
  useTheme,
  Tabs,
  Tab,
  Button,
  Menu,
  MenuItem,
  IconButton,
  AppBar,
  Toolbar,
  useMediaQuery,
  Badge,
  Chip,
  TextField,
  InputAdornment,
  Card,
  CardContent,
  Tooltip,
  Alert,
  Snackbar,
  Fab,
  Fade,
  Stack,
  Divider
} from '@mui/material';
import {
  BarChart as BarChartIcon,
  Refresh as RefreshIcon,
  DateRange as DateRangeIcon,
  ArrowDropDown as ArrowDropDownIcon,
  Notifications as NotificationsIcon,
  Assignment as AssignmentIcon,
  Search as SearchIcon,
  Add as AddIcon,
  Analytics as AnalyticsIcon
} from '@mui/icons-material';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format, subDays } from 'date-fns';

// Import custom components
import { MainLayout } from '../components/layout/MainLayout';
import { RiskScoreCard } from '../components/dashboard/RiskScoreCard';
import { PipelineHealthCard } from '../components/dashboard/PipelineHealthCard';
import { TestFailureTable } from '../components/dashboard/TestFailureTable';
import { fetchDashboardData, type DashboardData } from '../services/dashboardService';
import { publishConfluenceReport } from '../services/confluenceService';
import {
    Description as DescriptionIcon
} from '@mui/icons-material';
import { CircularProgress } from '@mui/material';

// Simple AnalyticsTab component
const AnalyticsTab: React.FC = () => (
  <Box>
    <Typography variant="h6">Analytics Module</Typography>
    <Typography variant="body2" color="textSecondary">Detailed historical analysis coming soon.</Typography>
  </Box>
);

// Simple ReportsTab component
const ReportsTab: React.FC = () => (
  <Box>
    <Typography variant="h6">Reports Module</Typography>
    <Typography variant="body2" color="textSecondary">Custom report generation coming soon.</Typography>
  </Box>
);

// Define interfaces
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
  [key: string]: any;
}




// Tab panel component
const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`dashboard-tabpanel-${index}`}
      aria-labelledby={`dashboard-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
};

function a11yProps(index: number) {
  return {
    id: `dashboard-tab-${index}`,
    'aria-controls': `dashboard-tabpanel-${index}`,
  };
}





// Simple NotificationsTab component
const NotificationsTab: React.FC = () => (
  <Box>
    <Typography variant="h6">Notifications</Typography>
    <Typography variant="body2" color="textSecondary">System notifications coming soon.</Typography>
  </Box>
);

const Dashboard: React.FC = () => {

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [tabValue, setTabValue] = useState(0);
  const [dateRange, setDateRange] = useState('This Month');
  const [dateRangeMenuAnchorEl, setDateRangeMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' | 'warning' }>({
    open: false,
    message: '',
    severity: 'info'
  });
  const [startDate, setStartDate] = useState<Date | null>(subDays(new Date(), 30));
  const [endDate, setEndDate] = useState<Date | null>(new Date());
  
  // State for dashboard data
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  // Handle report generation
  const handleGenerateReport = async () => {
      if (!dashboardData) return;
      setIsGeneratingReport(true);
      try {
          await publishConfluenceReport(dashboardData);
          showSnackbar('Release Report published to Confluence!', 'success');
          // Optional: Open report in new tab
          // window.open(result.url, '_blank');
      } catch (error) {
          showSnackbar('Failed to publish report. Check credentials.', 'error');
      } finally {
          setIsGeneratingReport(false);
      }
  };

  // Fetch data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchDashboardData();
        setDashboardData(data);
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Handle tab change
  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // Handle date range menu
  const handleDateRangeMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setDateRangeMenuAnchorEl(event.currentTarget);
  };

  const handleDateRangeMenuClose = () => {
    setDateRangeMenuAnchorEl(null);
  };

  const handleDateRangeChange = (range: string) => {
    const today = new Date();

    switch (range) {
      case 'Today':
        setStartDate(today);
        setEndDate(today);
        break;
      case 'This Week':
        setStartDate(subDays(today, 7));
        setEndDate(today);
        break;
      case 'This Month':
        setStartDate(new Date(today.getFullYear(), today.getMonth(), 1));
        setEndDate(today);
        break;
      case 'This Year':
        setStartDate(new Date(today.getFullYear(), 0, 1));
        setEndDate(today);
        break;
      case 'Custom':
        // Custom range will be handled by the date picker
        break;
      default:
        break;
    }

    if (range !== 'Custom') {
      setDateRange(range);
      handleDateRangeMenuClose();
    }
  };

  // Handle refresh
  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);

    // Simulate API call
    setTimeout(() => {
      setIsRefreshing(false);
      showSnackbar('Data refreshed successfully', 'success');
    }, 1000);
  }, []);

  // Snackbar helpers
  const showSnackbar = (message: string, severity: 'success' | 'error' | 'info' | 'warning' = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleSnackbarClose = (_event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar({ ...snackbar, open: false });
  };



  // Format date range for display
  const formatDateRange = () => {
    if (dateRange === 'Custom' && startDate && endDate) {
      return `${format(startDate, 'MMM d, yyyy')} - ${format(endDate, 'MMM d, yyyy')}`;
    }
    return dateRange;
  };



  // Handle search
  const handleSearch = useCallback((query: string) => {
    // In a real app, this would filter the dashboard data
    console.log('Searching for:', query);
  }, []);

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <MainLayout>
        {/* Custom AppBar for the dashboard */}
        <AppBar
          position="static"
          color="transparent"
          elevation={0}
          sx={{
            borderBottom: `1px solid ${theme.palette.divider}`,
            mb: 3,
            bgcolor: 'background.paper',
          }}
        >
          <Toolbar disableGutters sx={{ px: { xs: 1, sm: 2 } }}>
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              aria-label="dashboard tabs"
              variant={isMobile ? 'scrollable' : 'standard'}
              scrollButtons="auto"
              allowScrollButtonsMobile
              sx={{
                '& .MuiTabs-indicator': {
                  height: 3,
                },
                '& .MuiTab-root': {
                  minWidth: 'auto',
                  px: { xs: 1, sm: 2 },
                  py: 2,
                  textTransform: 'none',
                  fontWeight: 500,
                  fontSize: '0.9375rem',
                },
              }}
            >
              <Tab
                label={<Box display="flex" alignItems="center">
                  <BarChartIcon sx={{ mr: 1, fontSize: '1.1rem' }} />
                  <span>Overview</span>
                </Box>}
                {...a11yProps(0)} />
              <Tab
                label={<Box display="flex" alignItems="center">
                  <AnalyticsIcon sx={{ mr: 1, fontSize: '1.1rem' }} />
                  <span>Analytics</span>
                </Box>}
                {...a11yProps(1)} />
              <Tab
                label={<Box display="flex" alignItems="center">
                  <AssignmentIcon sx={{ mr: 1, fontSize: '1.1rem' }} />
                  <span>Reports</span>
                </Box>}
                {...a11yProps(2)} />
              <Tab
                label={<Box display="flex" alignItems="center" position="relative">
                  <Badge badgeContent={3} color="error" overlap="circular" sx={{ mr: 1 }}>
                    <NotificationsIcon sx={{ fontSize: '1.1rem' }} />
                  </Badge>
                  <span>Notifications</span>
                </Box>}
                {...a11yProps(3)} />
            </Tabs>

            <Box flexGrow={1} />

            <Box display="flex" gap={1} ml={2}>
              {/* Date Range Picker */}
              <Button
                variant="outlined"
                size="small"
                startIcon={<DateRangeIcon />}
                endIcon={<ArrowDropDownIcon />}
                onClick={handleDateRangeMenuOpen}
                sx={{
                  minWidth: 'auto',
                  px: 2,
                  display: { xs: 'none', sm: 'inline-flex' },
                }}
              >
                {formatDateRange()}
              </Button>

              <Menu
                anchorEl={dateRangeMenuAnchorEl}
                open={Boolean(dateRangeMenuAnchorEl)}
                onClose={handleDateRangeMenuClose}
                anchorOrigin={{
                  vertical: 'bottom',
                  horizontal: 'right',
                }}
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right',
                }}
              >
                <MenuItem
                  dense
                  selected={dateRange === 'Today'}
                  onClick={() => handleDateRangeChange('Today')}
                >
                  <Typography variant="body2">Today</Typography>
                </MenuItem>
                <MenuItem
                  dense
                  selected={dateRange === 'This Week'}
                  onClick={() => handleDateRangeChange('This Week')}
                >
                  <Typography variant="body2">This Week</Typography>
                </MenuItem>
                <MenuItem
                  dense
                  selected={dateRange === 'This Month'}
                  onClick={() => handleDateRangeChange('This Month')}
                >
                  <Typography variant="body2">This Month</Typography>
                </MenuItem>
                <Divider />
                <Box px={2} py={1}>
                  <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                    Custom Range
                  </Typography>
                  <Box display="flex" gap={1} mb={1}>
                    <DatePicker
                      label="Start Date"
                      value={startDate}
                      onChange={(newValue) => {
                        setStartDate(newValue);
                        setDateRange('Custom');
                      }}
                      maxDate={endDate || undefined}
                      slotProps={{
                        textField: {
                          size: 'small',
                          fullWidth: true,
                        },
                      }} />
                    <DatePicker
                      label="End Date"
                      value={endDate}
                      onChange={(newValue) => {
                        setEndDate(newValue);
                        setDateRange('Custom');
                      }}
                      minDate={startDate || undefined}
                      slotProps={{
                        textField: {
                          size: 'small',
                          fullWidth: true,
                        },
                      }} />
                  </Box>
                  <Button
                    variant="contained"
                    size="small"
                    fullWidth
                    onClick={() => {
                      handleDateRangeMenuClose();
                    }}
                  >
                    Apply
                  </Button>
                </Box>
              </Menu>

              {/* Search */}
              <TextField
                size="small"
                placeholder="Search..."
                variant="outlined"
                onChange={(e) => handleSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                  sx: {
                    width: { xs: 150, sm: 200 },
                    '& input': {
                      py: 1,
                    },
                  },
                }} />

              {/* Refresh Button */}
              <Tooltip title="Refresh">
                <span>
                  <IconButton
                    onClick={handleRefresh}
                    disabled={isRefreshing}
                    size="small"
                    sx={{
                      color: isRefreshing ? theme.palette.primary.main : 'inherit',
                      animation: isRefreshing ? 'spin 2s linear infinite' : 'none',
                      '@keyframes spin': {
                        '0%': {
                          transform: 'rotate(0deg)',
                        },
                        '100%': {
                          transform: 'rotate(360deg)',
                        },
                      },
                    }}
                  >
                    <RefreshIcon />
                  </IconButton>
                </span>
              </Tooltip>

              <Tooltip title="Generate Release Report">
                  <span>
                    <IconButton
                        size="small"
                        onClick={handleGenerateReport}
                        disabled={isGeneratingReport || !dashboardData}
                        color="primary"
                    >
                        {isGeneratingReport ? <CircularProgress size={20} color="inherit" /> : <DescriptionIcon />}
                    </IconButton>
                  </span>
              </Tooltip>

              {/* Export Menu Removed for Cleanup */}
            </Box>
          </Toolbar>
        </AppBar>

        <Box sx={{ px: { xs: 1, sm: 2, md: 3 }, pb: 3 }}>
          {/* Overview Tab */}
          <TabPanel value={tabValue} index={0}>
          
            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
                    <Typography>Loading dashboard insights...</Typography>
                </Box>
            ) : dashboardData ? (
                <Fade in={!loading} timeout={800}>
                <Box>
                {/* Main Metrics Integration */}
                <Grid container spacing={3} sx={{ mb: 4, position: 'relative', zIndex: 1 }}>
                    <Grid size={{ xs: 12, md: 6, lg: 4 }}>
                        <RiskScoreCard 
                        score={dashboardData.riskScore.score} 
                        trend={dashboardData.riskScore.trend} 
                        trendValue={dashboardData.riskScore.trendValue}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6, lg: 4 }}>
                        <PipelineHealthCard 
                        status={dashboardData.pipelineHealth.status} 
                        score={dashboardData.pipelineHealth.score} 
                        trend={dashboardData.pipelineHealth.trend}
                        failedTestCount={dashboardData.pipelineHealth.failedTestCount}
                        />
                    </Grid>
                     <Grid size={{ xs: 12, md: 12, lg: 4 }}>
                        {/* Keeping QuickStats as a secondary metric container if needed, or we can replace it. 
                            Let's keep it below or integrated. 
                            For now, let's put the QuickStats here to fill the row 
                         */}
                          {/* QuickStats removed */}
                    </Grid>
                
                    <Grid size={{ xs: 12 }}>
                        <Box sx={{ mt: 2 }}>
                             <TestFailureTable failures={dashboardData.testFailures} />
                        </Box>
                    </Grid>
                </Grid>
                </Box>
                </Fade>
            ) : (
                 <Alert severity="error" sx={{ mb: 3 }}>Failed to load dashboard data.</Alert>
            )}

            <Grid container spacing={3} mb={4}>
                <Grid size={{ xs: 12, md: 8 }}>
                 <Stack spacing={3}>
                  {/* Build Duration Chart */}
                  <Card sx={{ height: 350, position: 'relative', overflow: 'hidden' }}>
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <Box>
                            <Typography variant="h6" fontWeight={600}>
                            Build Duration Trends
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                                Average build time over last 7 days
                            </Typography>
                        </Box>
                        <Chip label="Avg: 5m 20s" size="small" color="primary" variant="outlined" />
                      </Box>
                      <ResponsiveContainer width="100%" height={250}>
                        <AreaChart data={dashboardData ? dashboardData.buildDuration : []}>
                            <defs>
                            <linearGradient id="colorDuration" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={theme.palette.info.main} stopOpacity={0.3}/>
                                <stop offset="95%" stopColor={theme.palette.info.main} stopOpacity={0}/>
                            </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} vertical={false} />
                            <XAxis 
                                dataKey="date" 
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: theme.palette.text.secondary }}
                            />
                            <YAxis 
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: theme.palette.text.secondary }}
                                tickFormatter={(val) => `${val/60}m`}
                            />
                            <RechartsTooltip 
                                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: theme.shadows[3], backgroundColor: theme.palette.background.paper }}
                                formatter={(val: number) => [`${Math.floor(val/60)}m ${val%60}s`, 'Duration']}
                            />
                            <Area 
                                type="monotone" 
                                dataKey="durationSeconds" 
                                stroke={theme.palette.info.main} 
                                strokeWidth={3}
                                fillOpacity={1} 
                                fill="url(#colorDuration)" 
                            />
                        </AreaChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  {/* Failure Frequency Chart */}
                  <Card sx={{ height: 350 }}>
                     <CardContent>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <Box>
                            <Typography variant="h6" fontWeight={600}>
                             Failure Frequency
                            </Typography>
                             <Typography variant="caption" color="textSecondary">
                                Count of failed pipeline runs
                            </Typography>
                        </Box>
                      </Box>
                      <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={dashboardData ? dashboardData.failureFrequency : []}>
                             <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} vertical={false} />
                             <XAxis 
                                dataKey="date" 
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: theme.palette.text.secondary }}
                            />
                            <YAxis 
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: theme.palette.text.secondary }}
                                allowDecimals={false}
                            />
                            <RechartsTooltip 
                                cursor={{ fill: theme.palette.action.hover }}
                                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: theme.shadows[3], backgroundColor: theme.palette.background.paper }}
                            />
                            <Bar 
                                dataKey="count" 
                                fill={theme.palette.error.main} 
                                radius={[4, 4, 0, 0]}
                                barSize={40}
                            />
                        </BarChart>
                      </ResponsiveContainer>
                     </CardContent>
                  </Card>
                 </Stack>
                </Grid>

            </Grid>
          </TabPanel>

          {/* Analytics Tab */}
          <TabPanel value={tabValue} index={1}>
            <AnalyticsTab />
          </TabPanel>

          {/* Reports Tab */}
          <TabPanel value={tabValue} index={2}>
            <ReportsTab />
          </TabPanel>

          {/* Notifications Tab */}
          <TabPanel value={tabValue} index={3}>
            <NotificationsTab />
          </TabPanel>
        </Box>

        {/* Floating Action Button */}
        <Fab
          color="primary"
          aria-label="add"
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
          }}
          onClick={() => {
            // Handle FAB click
            showSnackbar('Create new item', 'info');
          }}
        >
          <AddIcon />
        </Fab>

        {/* Snackbar for notifications */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={handleSnackbarClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            onClose={handleSnackbarClose}
            severity={snackbar.severity}
            variant="filled"
            sx={{ width: '100%' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </MainLayout>
    </LocalizationProvider>
  );
};

export default Dashboard;


