// @ts-ignore
import React from 'react';
import { 
  Box, 
  Button, 
  Card, 
  CardContent, 
  Divider,
  FormControl,
  FormHelperText,
  InputLabel, 
  MenuItem, 
  Select,
  TextField, 
  Typography 
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { format } from 'date-fns';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import AlertMessage from '../common/AlertMessage';
import { simplifiedTeacherSchema } from '../../utils/teacherValidation';

interface TeacherData {
  name: string;
  email: string;
  username: string;
  password: string;
  phone: string;
  address: string;
  gender: 'Male' | 'Female' | 'Other';
  dateOfBirth: string;
  joinDate: string;
  qualification: string;
  experience: number;
  salary: number;
  subject: string;
  employeeId: string;
}

interface SimpleTeacherFormProps {
  initialData?: Partial<TeacherData>;
  onSubmit: (data: TeacherData) => void;
  isSubmitting: boolean;
  error?: string | null;
}

const SimpleTeacherForm: React.FC<SimpleTeacherFormProps> = ({ 
  initialData, 
  onSubmit, 
  isSubmitting, 
  error 
}: SimpleTeacherFormProps) => {
  const { 
    control, 
    handleSubmit, 
    formState: { errors }
  } = useForm<TeacherData>({
    resolver: yupResolver(simplifiedTeacherSchema),
    defaultValues: initialData || {
      name: '',
      email: '',
      username: '',
      password: '',
      phone: '',
      address: '',
      gender: 'Male',
      dateOfBirth: format(new Date(), 'yyyy-MM-dd'),
      joinDate: format(new Date(), 'yyyy-MM-dd'),
      qualification: '',
      experience: 0,
      salary: 0,
      subject: '',
      employeeId: ''
    }
  });

  return (
    <Card>
      <CardContent>
        {error && (
          <AlertMessage 
            type="error" 
            message={error} 
            open={!!error} 
          />
        )}
        
        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
        >
          <Box mb={3}>
            <Typography variant="h6" gutterBottom>
              Personal Details
            </Typography>
            <Divider />
            
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
              <Box sx={{ flex: '1 1 calc(50% - 8px)', minWidth: '240px' }}>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }: { field: any }) => (
                    <TextField
                      {...field}
                      label="Full Name"
                      fullWidth
                      error={!!errors.name}
                      helperText={errors.name?.message}
                    />
                  )}
                />
              </Box>
              
              <Box sx={{ flex: '1 1 calc(50% - 8px)', minWidth: '240px' }}>
                <Controller
                  name="gender"
                  control={control}
                  render={({ field }: { field: any }) => (
                    <FormControl fullWidth error={!!errors.gender}>
                      <InputLabel>Gender</InputLabel>
                      <Select {...field} label="Gender">
                        <MenuItem value="Male">Male</MenuItem>
                        <MenuItem value="Female">Female</MenuItem>
                        <MenuItem value="Other">Other</MenuItem>
                      </Select>
                      <FormHelperText>{errors.gender?.message}</FormHelperText>
                    </FormControl>
                  )}
                />
              </Box>
              
              <Box sx={{ flex: '1 1 calc(50% - 8px)', minWidth: '240px' }}>
                <Controller
                  name="dateOfBirth"
                  control={control}
                  render={({ field }: { field: any }) => (
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <DatePicker
                        label="Date of Birth"
                        value={field.value ? new Date(field.value) : null}
                        onChange={(date: Date | null) => {
                          field.onChange(date ? format(date, 'yyyy-MM-dd') : '');
                        }}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            error: !!errors.dateOfBirth,
                            helperText: errors.dateOfBirth?.message || '',
                          },
                        }}
                      />
                    </LocalizationProvider>
                  )}
                />
              </Box>
              
              <Box sx={{ flex: '1 1 calc(50% - 8px)', minWidth: '240px' }}>
                <Controller
                  name="phone"
                  control={control}
                  render={({ field }: { field: any }) => (
                    <TextField
                      {...field}
                      label="Contact Number"
                      fullWidth
                      error={!!errors.phone}
                      helperText={errors.phone?.message}
                    />
                  )}
                />
              </Box>
              
              <Box sx={{ flex: '1 1 calc(50% - 8px)', minWidth: '240px' }}>
                <Controller
                  name="email"
                  control={control}
                  render={({ field }: { field: any }) => (
                    <TextField
                      {...field}
                      label="Email"
                      type="email"
                      fullWidth
                      error={!!errors.email}
                      helperText={errors.email?.message}
                    />
                  )}
                />
              </Box>
              
              <Box sx={{ flex: '1 1 calc(50% - 8px)', minWidth: '240px' }}>
                <Controller
                  name="username"
                  control={control}
                  render={({ field }: { field: any }) => (
                    <TextField
                      {...field}
                      label="Username"
                      fullWidth
                      error={!!errors.username}
                      helperText={errors.username?.message}
                    />
                  )}
                />
              </Box>
              
              <Box sx={{ flex: '1 1 calc(50% - 8px)', minWidth: '240px' }}>
                <Controller
                  name="password"
                  control={control}
                  render={({ field }: { field: any }) => (
                    <TextField
                      {...field}
                      label="Password"
                      type="password"
                      fullWidth
                      error={!!errors.password}
                      helperText={errors.password?.message}
                    />
                  )}
                />
              </Box>
              
              <Box sx={{ flex: '1 1 calc(50% - 8px)', minWidth: '240px' }}>
                <Controller
                  name="address"
                  control={control}
                  render={({ field }: { field: any }) => (
                    <TextField
                      {...field}
                      label="Address"
                      fullWidth
                      error={!!errors.address}
                      helperText={errors.address?.message}
                    />
                  )}
                />
              </Box>
            </Box>
          </Box>
          
          <Box mb={3}>
            <Typography variant="h6" gutterBottom>
              Professional Details
            </Typography>
            <Divider />
            
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
              <Box sx={{ flex: '1 1 calc(50% - 8px)', minWidth: '240px' }}>
                <Controller
                  name="qualification"
                  control={control}
                  render={({ field }: { field: any }) => (
                    <TextField
                      {...field}
                      label="Qualification"
                      fullWidth
                      error={!!errors.qualification}
                      helperText={errors.qualification?.message}
                    />
                  )}
                />
              </Box>
              
              <Box sx={{ flex: '1 1 calc(50% - 8px)', minWidth: '240px' }}>
                <Controller
                  name="subject"
                  control={control}
                  render={({ field }: { field: any }) => (
                    <TextField
                      {...field}
                      label="Subject"
                      fullWidth
                      error={!!errors.subject}
                      helperText={errors.subject?.message}
                    />
                  )}
                />
              </Box>
              
              <Box sx={{ flex: '1 1 calc(50% - 8px)', minWidth: '240px' }}>
                <Controller
                  name="experience"
                  control={control}
                  render={({ field }: { field: any }) => (
                    <TextField
                      {...field}
                      label="Experience (Years)"
                      type="number"
                      inputProps={{ min: 0 }}
                      fullWidth
                      error={!!errors.experience}
                      helperText={errors.experience?.message}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => field.onChange(Number(e.target.value))}
                    />
                  )}
                />
              </Box>
              
              <Box sx={{ flex: '1 1 calc(50% - 8px)', minWidth: '240px' }}>
                <Controller
                  name="salary"
                  control={control}
                  render={({ field }: { field: any }) => (
                    <TextField
                      {...field}
                      label="Salary"
                      type="number"
                      inputProps={{ min: 0 }}
                      fullWidth
                      error={!!errors.salary}
                      helperText={errors.salary?.message}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => field.onChange(Number(e.target.value))}
                    />
                  )}
                />
              </Box>
              
              <Box sx={{ flex: '1 1 calc(50% - 8px)', minWidth: '240px' }}>
                <Controller
                  name="joinDate"
                  control={control}
                  render={({ field }: { field: any }) => (
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <DatePicker
                        label="Joining Date"
                        value={field.value ? new Date(field.value) : null}
                        onChange={(date: Date | null) => {
                          field.onChange(date ? format(date, 'yyyy-MM-dd') : '');
                        }}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            error: !!errors.joinDate,
                            helperText: errors.joinDate?.message || '',
                          },
                        }}
                      />
                    </LocalizationProvider>
                  )}
                />
              </Box>
              
              <Box sx={{ flex: '1 1 calc(50% - 8px)', minWidth: '240px' }}>
                <Controller
                  name="employeeId"
                  control={control}
                  render={({ field }: { field: any }) => (
                    <TextField
                      {...field}
                      label="Employee ID"
                      fullWidth
                      error={!!errors.employeeId}
                      helperText={errors.employeeId?.message}
                    />
                  )}
                />
              </Box>
            </Box>
          </Box>
          
          <Box display="flex" justifyContent="flex-end" mt={3}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : 'Save Teacher'}
            </Button>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default SimpleTeacherForm; 