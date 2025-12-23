import React, { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TablePagination,
  TextField,
  InputAdornment,
  Button,
  IconButton,
  Tooltip,
  Menu,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  SelectChangeEvent,
  useTheme,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterListIcon,
  FileDownload as FileDownloadIcon,
  MoreVert as MoreVertIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';

interface ReportData {
  id: string;
  name: string;
  date: string;
  type: string;
  status: 'completed' | 'pending' | 'failed';
  views: number;
  lastUpdated: string;
}

const createReportData = (
  id: string,
  name: string,
  date: string,
  type: string,
  status: 'completed' | 'pending' | 'failed',
  views: number,
  lastUpdated: string
): ReportData => ({
  id,
  name,
  date,
  type,
  status,
  views,
  lastUpdated,
});

const reports: ReportData[] = [
  createReportData('1', 'Monthly Sales Report', '2023-01-15', 'Sales', 'completed', 42, '2023-01-14 14:30'),
  createReportData('2', 'User Activity Log', '2023-01-16', 'Users', 'pending', 18, '2023-01-15 09:15'),
  createReportData('3', 'Inventory Status', '2023-01-17', 'Inventory', 'completed', 27, '2023-01-16 16:45'),
  createReportData('4', 'Marketing Campaign', '2023-01-18', 'Marketing', 'failed', 8, '2023-01-17 11:20'),
  createReportData('5', 'Customer Feedback', '2023-01-19', 'Customers', 'completed', 35, '2023-01-18 10:00'),
  createReportData('6', 'Financial Summary', '2023-01-20', 'Finance', 'pending', 12, '2023-01-19 15:30'),
  createReportData('7', 'Website Analytics', '2023-01-21', 'Analytics', 'completed', 53, '2023-01-20 13:45'),
  createReportData('8', 'Product Performance', '2023-01-22', 'Products', 'completed', 29, '2023-01-21 17:20'),
];

type Order = 'asc' | 'desc';

interface HeadCell {
  id: keyof ReportData;
  label: string;
  numeric: boolean;
  sortable: boolean;
}

const headCells: readonly HeadCell[] = [
  { id: 'name', numeric: false, label: 'Report Name', sortable: true },
  { id: 'type', numeric: false, label: 'Type', sortable: true },
  { id: 'date', numeric: false, label: 'Date', sortable: true },
  { id: 'status', numeric: false, label: 'Status', sortable: true },
  { id: 'views', numeric: true, label: 'Views', sortable: true },
  { id: 'lastUpdated', numeric: false, label: 'Last Updated', sortable: true },
  { id: 'actions', numeric: true, label: 'Actions', sortable: false },
];

const ReportsTab: React.FC = () => {
  const theme = useTheme();
  const [order, setOrder] = useState<Order>('asc');
  const [orderBy, setOrderBy] = useState<keyof ReportData>('date');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedReport, setSelectedReport] = useState<string | null>(null);

  const handleRequestSort = (property: keyof ReportData) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  const handleStatusFilterChange = (event: SelectChangeEvent) => {
    setStatusFilter(event.target.value);
    setPage(0);
  };

  const handleTypeFilterChange = (event: SelectChangeEvent) => {
    setTypeFilter(event.target.value);
    setPage(0);
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, reportId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedReport(reportId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedReport(null);
  };

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const matchesSearch = report.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.type.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
      const matchesType = typeFilter === 'all' || report.type === typeFilter;
      
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [searchTerm, statusFilter, typeFilter]);

  const sortedReports = useMemo(() => {
    return [...filteredReports].sort((a, b) => {
      if (orderBy === 'date' || orderBy === 'lastUpdated') {
        return order === 'asc'
          ? new Date(a[orderBy]).getTime() - new Date(b[orderBy]).getTime()
          : new Date(b[orderBy]).getTime() - new Date(a[orderBy]).getTime();
      }
      
      if (orderBy === 'views') {
        return order === 'asc' ? a.views - b.views : b.views - a.views;
      }
      
      if (orderBy === 'status' || orderBy === 'type' || orderBy === 'name') {
        return order === 'asc'
          ? a[orderBy].localeCompare(b[orderBy])
          : b[orderBy].localeCompare(a[orderBy]);
      }
      
      return 0;
    });
  }, [filteredReports, order, orderBy]);

  const paginatedReports = useMemo(() => {
    return sortedReports.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [sortedReports, page, rowsPerPage]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return theme.palette.success.main;
      case 'pending':
        return theme.palette.warning.main;
      case 'failed':
        return theme.palette.error.main;
      default:
        return theme.palette.text.primary;
    }
  };

  const handleExport = () => {
    // In a real app, this would trigger a file download
    console.log('Exporting report data...');
  };

  return (
    <Box>
      <Box mb={3} display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
        <Typography variant="h6" fontWeight={600}>
          Reports
        </Typography>
        <Box display="flex" gap={2} flexWrap="wrap">
          <Button
            variant="contained"
            color="primary"
            startIcon={<FileDownloadIcon />}
            onClick={handleExport}
          >
            Export All
          </Button>
          <Button variant="outlined" color="primary">
            Create Report
          </Button>
        </Box>
      </Box>

      <Box mb={3} display="flex" gap={2} flexWrap="wrap">
        <TextField
          size="small"
          placeholder="Search reports..."
          variant="outlined"
          value={searchTerm}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{ minWidth: 250 }}
        />
        <FormControl size="small" variant="outlined" sx={{ minWidth: 180 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={statusFilter}
            onChange={handleStatusFilterChange}
            label="Status"
          >
            <MenuItem value="all">All Statuses</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="failed">Failed</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" variant="outlined" sx={{ minWidth: 150 }}>
          <InputLabel>Type</InputLabel>
          <Select
            value={typeFilter}
            onChange={handleTypeFilterChange}
            label="Type"
          >
            <MenuItem value="all">All Types</MenuItem>
            <MenuItem value="Sales">Sales</MenuItem>
            <MenuItem value="Users">Users</MenuItem>
            <MenuItem value="Inventory">Inventory</MenuItem>
            <MenuItem value="Marketing">Marketing</MenuItem>
            <MenuItem value="Customers">Customers</MenuItem>
            <MenuItem value="Finance">Finance</MenuItem>
            <MenuItem value="Analytics">Analytics</MenuItem>
            <MenuItem value="Products">Products</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <Paper variant="outlined">
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {headCells.map((headCell) => (
                  <TableCell
                    key={headCell.id}
                    align={headCell.numeric ? 'right' : 'left'}
                    sortDirection={orderBy === headCell.id ? order : false}
                    sx={{ fontWeight: 600, backgroundColor: theme.palette.background.default }}
                  >
                    {headCell.sortable ? (
                      <TableSortLabel
                        active={orderBy === headCell.id}
                        direction={orderBy === headCell.id ? order : 'asc'}
                        onClick={() => handleRequestSort(headCell.id)}
                      >
                        {headCell.label}
                      </TableSortLabel>
                    ) : (
                      headCell.label
                    )}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedReports.length > 0 ? (
                paginatedReports.map((report) => (
                  <TableRow hover key={report.id}>
                    <TableCell>{report.name}</TableCell>
                    <TableCell>{report.type}</TableCell>
                    <TableCell>{new Date(report.date).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Box
                        component="span"
                        sx={{
                          display: 'inline-block',
                          px: 1,
                          py: 0.5,
                          borderRadius: 1,
                          backgroundColor: `${getStatusColor(report.status)}20`,
                          color: getStatusColor(report.status),
                          fontWeight: 500,
                          textTransform: 'capitalize',
                        }}
                      >
                        {report.status}
                      </Box>
                    </TableCell>
                    <TableCell align="right">{report.views}</TableCell>
                    <TableCell>{new Date(report.lastUpdated).toLocaleString()}</TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuClick(e, report.id)}
                        aria-label="actions"
                      >
                        <MoreVertIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={headCells.length} align="center" sx={{ py: 4 }}>
                    <Typography color="textSecondary">
                      No reports found matching your criteria
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredReports.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        onClick={handleMenuClose}
      >
        <MenuItem>
          <VisibilityIcon fontSize="small" sx={{ mr: 1 }} />
          View
        </MenuItem>
        <MenuItem>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem>
          <FileDownloadIcon fontSize="small" sx={{ mr: 1 }} />
          Export
        </MenuItem>
        <MenuItem sx={{ color: theme.palette.error.main }}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default ReportsTab;
