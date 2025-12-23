import React, { useState } from 'react';
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  ToggleButtonGroup,
  ToggleButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  useTheme,
} from '@mui/material';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  AreaChart,
  Area,
} from 'recharts';

const AnalyticsTab: React.FC = () => {
  const theme = useTheme();
  const [timeRange, setTimeRange] = useState('month');
  const [metric, setMetric] = useState('revenue');
  const [chartType, setChartType] = useState('line');

  // Sample data for different metrics
  const analyticsData = {
    month: [
      { name: 'Jan', revenue: 4000, users: 2400, orders: 2400, profit: 2000 },
      { name: 'Feb', revenue: 3000, users: 1398, orders: 2210, profit: 1800 },
      { name: 'Mar', revenue: 2000, users: 9800, orders: 2290, profit: 2500 },
      { name: 'Apr', revenue: 2780, users: 3908, orders: 2000, profit: 2100 },
      { name: 'May', revenue: 1890, users: 4800, orders: 2181, profit: 1900 },
      { name: 'Jun', revenue: 2390, users: 3800, orders: 2500, profit: 2300 },
    ],
    week: [
      { name: 'Week 1', revenue: 1000, users: 400, orders: 800, profit: 600 },
      { name: 'Week 2', revenue: 1200, users: 500, orders: 900, profit: 700 },
      { name: 'Week 3', revenue: 900, users: 450, orders: 850, profit: 650 },
      { name: 'Week 4', revenue: 1100, users: 480, orders: 880, profit: 680 },
    ],
  };

  const pieData = [
    { name: 'Desktop', value: 400 },
    { name: 'Mobile', value: 300 },
    { name: 'Tablet', value: 200 },
    { name: 'Other', value: 100 },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  const renderChart = () => {
    const data = analyticsData[timeRange as keyof typeof analyticsData];
    const ChartComponent = chartType === 'line' ? LineChart : BarChart;
    const DataComponent = chartType === 'line' ? Line : Bar;

    return (
      <ResponsiveContainer width="100%" height={400}>
        <ChartComponent data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
          <XAxis 
            dataKey="name" 
            tick={{ fill: theme.palette.text.secondary }}
            axisLine={{ stroke: theme.palette.divider }}
          />
          <YAxis 
            tick={{ fill: theme.palette.text.secondary }}
            axisLine={{ stroke: theme.palette.divider }}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: theme.palette.background.paper,
              borderColor: theme.palette.divider,
              borderRadius: theme.shape.borderRadius,
            }}
          />
          <Legend />
          <DataComponent
            type="monotone"
            dataKey={metric}
            stroke={theme.palette.primary.main}
            fill={theme.palette.primary.main}
            fillOpacity={0.8}
            strokeWidth={2}
            dot={chartType === 'line'}
            activeDot={chartType === 'line' ? { r: 6 } : undefined}
          />
        </ChartComponent>
      </ResponsiveContainer>
    );
  };

  return (
    <Box>
      <Box mb={4} display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
        <Typography variant="h6" fontWeight={600}>
          Analytics Dashboard
        </Typography>
        <Box display="flex" gap={2} flexWrap="wrap">
          <FormControl size="small" variant="outlined" sx={{ minWidth: 150 }}>
            <InputLabel>Time Range</InputLabel>
            <Select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              label="Time Range"
            >
              <MenuItem value="week">This Week</MenuItem>
              <MenuItem value="month">This Month</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" variant="outlined" sx={{ minWidth: 150 }}>
            <InputLabel>Metric</InputLabel>
            <Select
              value={metric}
              onChange={(e) => setMetric(e.target.value)}
              label="Metric"
            >
              <MenuItem value="revenue">Revenue</MenuItem>
              <MenuItem value="users">Users</MenuItem>
              <MenuItem value="orders">Orders</MenuItem>
              <MenuItem value="profit">Profit</MenuItem>
            </Select>
          </FormControl>
          <ToggleButtonGroup
            value={chartType}
            exclusive
            onChange={(_, value) => value && setChartType(value)}
            size="small"
            aria-label="chart type"
          >
            <ToggleButton value="line" aria-label="line chart">
              <Typography variant="caption">Line</Typography>
            </ToggleButton>
            <ToggleButton value="bar" aria-label="bar chart">
              <Typography variant="caption">Bar</Typography>
            </ToggleButton>
          </ToggleButtonGroup>
          <Button variant="outlined" size="small">
            Export Data
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Box height={450}>
                {renderChart()}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 3, height: 'calc(50% - 12px)' }}>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                Traffic Sources
              </Typography>
              <Box height={200}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      fill="#8884d8"
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
          <Card sx={{ height: 'calc(50% - 12px)' }}>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                Performance
              </Typography>
              <Box height={200}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={analyticsData[timeRange as keyof typeof analyticsData].slice(0, 6)}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="name" />
                    <PolarRadiusAxis angle={30} domain={[0, 5000]} />
                    <Radar
                      name="Performance"
                      dataKey="revenue"
                      stroke={theme.palette.primary.main}
                      fill={theme.palette.primary.main}
                      fillOpacity={0.6}
                    />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                Revenue Trend
              </Typography>
              <Box height={300}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analyticsData[timeRange as keyof typeof analyticsData]}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.8} />
                        <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis 
                      dataKey="name" 
                      tick={{ fill: theme.palette.text.secondary }}
                      axisLine={{ stroke: theme.palette.divider }}
                    />
                    <YAxis 
                      tick={{ fill: theme.palette.text.secondary }}
                      axisLine={{ stroke: theme.palette.divider }}
                    />
                    <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: theme.palette.background.paper,
                        borderColor: theme.palette.divider,
                        borderRadius: theme.shape.borderRadius,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke={theme.palette.primary.main}
                      fillOpacity={1}
                      fill="url(#colorRevenue)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                User Activity
              </Typography>
              <Box height={300}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData[timeRange as keyof typeof analyticsData]}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fill: theme.palette.text.secondary }}
                      axisLine={{ stroke: theme.palette.divider }}
                    />
                    <YAxis 
                      tick={{ fill: theme.palette.text.secondary }}
                      axisLine={{ stroke: theme.palette.divider }}
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: theme.palette.background.paper,
                        borderColor: theme.palette.divider,
                        borderRadius: theme.shape.borderRadius,
                      }}
                    />
                    <Bar dataKey="users" fill="#8884d8" name="Users" />
                    <Bar dataKey="orders" fill="#82ca9d" name="Orders" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AnalyticsTab;
