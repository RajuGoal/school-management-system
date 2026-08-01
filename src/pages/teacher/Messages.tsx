// @ts-ignore
import React, { useState, useEffect } from 'react';
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  IconButton,
  InputAdornment,
  List,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import {
  Send as SendIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  AttachFile as AttachFileIcon,
  EmojiEmotions as EmojiIcon,
  Delete as DeleteIcon,
  Archive as ArchiveIcon,
  MarkEmailRead as MarkReadIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  Circle as CircleIcon,
  Add as AddIcon,
  Menu as MenuIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';

// Mock data for conversations
const mockConversations = [
  {
    id: 1,
    name: 'Emma Johnson (Parent)',
    avatar: '',
    lastMessage: 'Thank you for helping Michael with his homework.',
    timestamp: '2023-12-04T15:30:00',
    unread: true,
    starred: false,
    type: 'parent',
    messages: [
      {
        id: 1,
        senderId: 2, // Parent
        text: 'Good afternoon, I wanted to ask about Michael\'s upcoming math test.',
        timestamp: '2023-12-04T10:15:00',
      },
      {
        id: 2,
        senderId: 1, // Teacher (user)
        text: 'Hello Ms. Johnson. The math test will cover chapters 5-7 with emphasis on algebraic equations.',
        timestamp: '2023-12-04T11:20:00',
      },
      {
        id: 3,
        senderId: 2,
        text: "That's very helpful. Michael has been struggling with factoring. Is there any extra material you could recommend?",
        timestamp: '2023-12-04T13:45:00',
      },
      {
        id: 4,
        senderId: 1,
        text: "Certainly! I'll send over some practice problems specific to factoring. He can also visit me during office hours on Wednesday.",
        timestamp: '2023-12-04T14:10:00',
      },
      {
        id: 5,
        senderId: 2,
        text: 'Thank you for helping Michael with his homework.',
        timestamp: '2023-12-04T15:30:00',
      },
    ],
  },
  {
    id: 2,
    name: 'David Williams (Parent)',
    avatar: '',
    lastMessage: 'We\'ll make sure Sophia completes her assignment on time.',
    timestamp: '2023-12-03T18:45:00',
    unread: false,
    starred: true,
    type: 'parent',
    messages: [
      {
        id: 1,
        senderId: 3, // Parent
        text: 'Hello, I noticed Sophia hasn\'t turned in her last assignment.',
        timestamp: '2023-12-03T16:20:00',
      },
      {
        id: 2,
        senderId: 1, // Teacher
        text: 'Yes, Mr. Williams. The geometry assignment was due yesterday. She usually submits her work on time, so I was a bit concerned.',
        timestamp: '2023-12-03T16:45:00',
      },
      {
        id: 3,
        senderId: 3,
        text: 'I appreciate you letting me know. She wasn\'t feeling well yesterday, but I\'ll make sure she completes it tonight.',
        timestamp: '2023-12-03T17:30:00',
      },
      {
        id: 4,
        senderId: 1,
        text: 'No problem at all. I hope she feels better soon. She can submit it by tomorrow without penalty.',
        timestamp: '2023-12-03T18:00:00',
      },
      {
        id: 5,
        senderId: 3,
        text: 'We\'ll make sure Sophia completes her assignment on time.',
        timestamp: '2023-12-03T18:45:00',
      },
    ],
  },
  {
    id: 3,
    name: 'Alex Martinez (Student)',
    avatar: '',
    lastMessage: 'I\'ve attached my revised essay for your review.',
    timestamp: '2023-12-02T14:20:00',
    unread: false,
    starred: false,
    type: 'student',
    messages: [
      {
        id: 1,
        senderId: 4, // Student
        text: 'Professor, I\'m having trouble understanding the trigonometric functions. Could you recommend some resources?',
        timestamp: '2023-12-01T09:30:00',
      },
      {
        id: 2,
        senderId: 1, // Teacher
        text: 'Hi Alex, I\'d suggest reviewing Chapter 9 in your textbook. Also, there are some excellent videos on Khan Academy about sine, cosine, and tangent functions.',
        timestamp: '2023-12-01T10:15:00',
      },
      {
        id: 3,
        senderId: 4,
        text: 'Thank you! I\'ll check those out tonight. Is it possible to schedule a short meeting to go over a few specific problems?',
        timestamp: '2023-12-01T11:20:00',
      },
      {
        id: 4,
        senderId: 1,
        text: 'Certainly. I have office hours tomorrow from 3-5 PM, or we could meet after class on Thursday. Which works better for you?',
        timestamp: '2023-12-01T13:05:00',
      },
      {
        id: 5,
        senderId: 4,
        text: 'I\'ll come to your office hours tomorrow. Thank you for your help!',
        timestamp: '2023-12-01T14:30:00',
      },
      {
        id: 6,
        senderId: 4,
        text: 'I\'ve attached my revised essay for your review.',
        timestamp: '2023-12-02T14:20:00',
        attachment: {
          name: 'Revised_Essay.docx',
          size: '1.2 MB',
        },
      },
    ],
  },
  {
    id: 4,
    name: 'Sarah Thompson (Student)',
    avatar: '',
    lastMessage: 'I\'ll submit it by tomorrow morning.',
    timestamp: '2023-12-01T16:40:00',
    unread: false,
    starred: false,
    type: 'student',
    messages: [
      {
        id: 1,
        senderId: 5, // Student
        text: 'Hi Ms. Davis, I wanted to ask for an extension on my project. I\'ve been sick this week and couldn\'t complete it on time.',
        timestamp: '2023-12-01T15:10:00',
      },
      {
        id: 2,
        senderId: 1, // Teacher
        text: 'Hello Sarah, I\'m sorry to hear you\'ve been sick. Yes, you can have an extension until Friday. Please get well soon!',
        timestamp: '2023-12-01T15:45:00',
      },
      {
        id: 3,
        senderId: 5,
        text: 'Thank you so much for understanding. I\'ll submit it by tomorrow morning.',
        timestamp: '2023-12-01T16:40:00',
      },
    ],
  },
  {
    id: 5,
    name: 'Math Department',
    avatar: '',
    lastMessage: 'Don\'t forget about the department meeting tomorrow at 2 PM.',
    timestamp: '2023-11-30T11:20:00',
    unread: false,
    starred: true,
    type: 'staff',
    messages: [
      {
        id: 1,
        senderId: 6, // Staff
        text: 'Dear faculty, there will be a department meeting on Thursday to discuss the upcoming curriculum changes.',
        timestamp: '2023-11-30T09:15:00',
      },
      {
        id: 2,
        senderId: 6,
        text: 'Please prepare a brief summary of your current units and any suggestions for improvement.',
        timestamp: '2023-11-30T09:17:00',
      },
      {
        id: 3,
        senderId: 1, // Teacher
        text: 'I\'ll be there. Should we bring printed copies of our curricula?',
        timestamp: '2023-11-30T10:30:00',
      },
      {
        id: 4,
        senderId: 6,
        text: 'Digital copies will be sufficient. We\'ll be discussing them on the projector.',
        timestamp: '2023-11-30T10:45:00',
      },
      {
        id: 5,
        senderId: 6,
        text: 'Don\'t forget about the department meeting tomorrow at 2 PM.',
        timestamp: '2023-11-30T11:20:00',
      },
    ],
  },
];

// Drawer width constant
const DRAWER_WIDTH = 320;

const TeacherMessages: React.FC = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedConversation, setSelectedConversation] = useState<typeof mockConversations[0] | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredConversations, setFilteredConversations] = useState(mockConversations);
  const [showOnlyStarred, setShowOnlyStarred] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [filterType, setFilterType] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 900);

  useEffect(() => {
    // Simulate API loading
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 900);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    let filtered = mockConversations;
    
    // Filter by search query
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        conversation =>
          conversation.name.toLowerCase().includes(query) ||
          conversation.lastMessage.toLowerCase().includes(query)
      );
    }
    
    // Filter by starred status
    if (showOnlyStarred) {
      filtered = filtered.filter(conversation => conversation.starred);
    }
    
    // Filter by conversation type
    if (filterType) {
      filtered = filtered.filter(conversation => conversation.type === filterType);
    }
    
    setFilteredConversations(filtered);

    // If the currently selected conversation is filtered out, deselect it
    if (selectedConversation && !filtered.find(c => c.id === selectedConversation.id)) {
      setSelectedConversation(null);
    }
  }, [searchQuery, showOnlyStarred, filterType, selectedConversation]);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleConversationSelect = (id: number) => {
    const conversation = mockConversations.find(conv => conv.id === id);
    if (conversation) {
      setSelectedConversation(conversation);
      
      if (isMobile) {
        setMobileOpen(false);
      }
    }
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return;
    
    // In a real app, this would make an API call to send the message
    console.log('Sending message:', {
      conversationId: selectedConversation.id,
      text: newMessage,
    });
    
    // For demo purposes, we'd update the local state to reflect the sent message
    // In a real app, you would update the state based on API response
    
    // Clear the input field
    setNewMessage('');
  };

  const handleInputKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleOpenFilterMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseFilterMenu = () => {
    setAnchorEl(null);
  };

  const handleFilterSelect = (type: string | null) => {
    setFilterType(type);
    handleCloseFilterMenu();
  };

  const handleToggleStarred = () => {
    setShowOnlyStarred(!showOnlyStarred);
  };

  const handleToggleConversationStar = (id: number, event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    
    // In a real app, this would make an API call to toggle the starred status
    console.log('Toggling star for conversation:', id);
    
    // For demo purposes, we'd update the local state to reflect the change
  };

  const formatMessageTime = (timestamp: string) => {
    const messageDate = new Date(timestamp);
    const today = new Date();
    
    // If message is from today, show time only
    if (messageDate.toDateString() === today.toDateString()) {
      return format(messageDate, 'h:mm a');
    }
    
    // If message is from this year, show month and day
    if (messageDate.getFullYear() === today.getFullYear()) {
      return format(messageDate, 'MMM d');
    }
    
    // Otherwise show date with year
    return format(messageDate, 'MMM d, yyyy');
  };
  
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part.charAt(0))
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  if (loading) {
    return <Loading />;
  }

  const drawerContent = (
    <Box>
      <Toolbar>
        <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
          Messages
        </Typography>
        <IconButton color={showOnlyStarred ? 'primary' : 'default'} onClick={handleToggleStarred}>
          {showOnlyStarred ? <StarIcon /> : <StarBorderIcon />}
        </IconButton>
        <IconButton
          color={filterType ? 'primary' : 'default'}
          onClick={handleOpenFilterMenu}
        >
          <FilterIcon />
        </IconButton>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleCloseFilterMenu}
        >
          <MenuItem onClick={() => handleFilterSelect(null)} selected={filterType === null}>
            All Messages
          </MenuItem>
          <MenuItem onClick={() => handleFilterSelect('student')} selected={filterType === 'student'}>
            Students
          </MenuItem>
          <MenuItem onClick={() => handleFilterSelect('parent')} selected={filterType === 'parent'}>
            Parents
          </MenuItem>
          <MenuItem onClick={() => handleFilterSelect('staff')} selected={filterType === 'staff'}>
            Staff
          </MenuItem>
        </Menu>
      </Toolbar>
      <Divider />
      <Box sx={{ p: 2 }}>
        <TextField
          fullWidth
          placeholder="Search messages..."
          size="small"
          value={searchQuery}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
      </Box>
      <List sx={{ overflow: 'auto' }}>
        {filteredConversations.length === 0 ? (
          <Box sx={{ p: 2, textAlign: 'center' }}>
            <Typography color="text.secondary">No messages found</Typography>
          </Box>
        ) : (
          filteredConversations.map((conversation: typeof mockConversations[0]) => (
            <React.Fragment key={conversation.id}>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <ListItemButton
                  alignItems="flex-start"
                  selected={selectedConversation?.id === conversation.id}
                  onClick={() => handleConversationSelect(conversation.id)}
                  sx={{
                    py: 1.5,
                    px: 2,
                    borderLeft: conversation.unread 
                      ? `3px solid ${theme.palette.primary.main}` 
                      : '3px solid transparent',
                  }}
                >
                  <ListItemAvatar>
                    {conversation.avatar ? (
                      <Avatar src={conversation.avatar} />
                    ) : (
                      <Avatar sx={{ bgcolor: conversation.type === 'parent' 
                        ? theme.palette.primary.main 
                        : theme.palette.secondary.main }}
                      >
                        {getInitials(conversation.name)}
                      </Avatar>
                    )}
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Typography
                          variant="subtitle2"
                          sx={{
                            fontWeight: conversation.unread ? 'bold' : 'normal',
                            maxWidth: '75%',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {conversation.name}
                        </Typography>
                        <Box display="flex" alignItems="center">
                          {conversation.unread && (
                            <CircleIcon
                              fontSize="small"
                              color="primary"
                              sx={{ fontSize: 10, mr: 0.5 }}
                            />
                          )}
                          <IconButton
                            size="small"
                            onClick={(e: React.MouseEvent<HTMLButtonElement>) => handleToggleConversationStar(conversation.id, e)}
                            sx={{ p: 0.5 }}
                          >
                            {conversation.starred ? (
                              <StarIcon fontSize="small" color="primary" />
                            ) : (
                              <StarBorderIcon fontSize="small" />
                            )}
                          </IconButton>
                        </Box>
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            maxWidth: '100%',
                            fontWeight: conversation.unread ? 'medium' : 'normal',
                          }}
                        >
                          {conversation.lastMessage}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ fontWeight: conversation.unread ? 'medium' : 'normal' }}
                        >
                          {formatMessageTime(conversation.timestamp)}
                        </Typography>
                      </Box>
                    }
                    secondaryTypographyProps={{ component: 'div' }}
                  />
                </ListItemButton>
              </motion.div>
              <Divider variant="inset" component="li" />
            </React.Fragment>
          ))
        )}
      </List>
      <Divider />
      <Box sx={{ p: 2 }}>
        <Button
          fullWidth
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ mt: 1 }}
        >
          New Message
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', height: '100%' }}>
      <PageHeader
        title="Messages"
        subtitle="Communicate with students and parents"
      />

      <Box sx={{ display: 'flex', flexGrow: 1, mt: 3, height: 'calc(100vh - 180px)' }}>
        {/* Conversation list drawer */}
        <Box
          component="nav"
          sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}
        >
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={handleDrawerToggle}
            ModalProps={{ keepMounted: true }}
            sx={{
              display: { xs: 'block', md: 'none' },
              '& .MuiDrawer-paper': {
                boxSizing: 'border-box',
                width: DRAWER_WIDTH,
              },
            }}
          >
            {drawerContent}
          </Drawer>
          <Drawer
            variant="permanent"
            sx={{
              display: { xs: 'none', md: 'block' },
              '& .MuiDrawer-paper': {
                boxSizing: 'border-box',
                width: DRAWER_WIDTH,
                position: 'relative',
                height: '100%',
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: 1,
              },
            }}
            open
          >
            {drawerContent}
          </Drawer>
        </Box>

        {/* Chat area */}
        <Box
          sx={{
            flexGrow: 1,
            p: 0,
            width: { xs: '100%', md: `calc(100% - ${DRAWER_WIDTH}px)` },
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {isMobile && (
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2, display: { md: 'none' }, position: 'absolute', top: 10, left: 10, zIndex: 1 }}
            >
              <MenuIcon />
            </IconButton>
          )}
          
          {selectedConversation ? (
            <>
              {/* Chat header */}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottom: `1px solid ${theme.palette.divider}`,
                  borderTopLeftRadius: { xs: 0, md: 4 },
                  borderTopRightRadius: 4,
                  bgcolor: theme.palette.background.paper,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {selectedConversation.avatar ? (
                    <Avatar src={selectedConversation.avatar} sx={{ mr: 2 }} />
                  ) : (
                    <Avatar
                      sx={{
                        mr: 2,
                        bgcolor: selectedConversation.type === 'parent'
                          ? theme.palette.primary.main
                          : theme.palette.secondary.main,
                      }}
                    >
                      {getInitials(selectedConversation.name)}
                    </Avatar>
                  )}
                  <Box>
                    <Typography variant="subtitle1">{selectedConversation.name}</Typography>
                    <Chip
                      size="small"
                      label={selectedConversation.type === 'parent' ? 'Parent' : 'Student'}
                      color={selectedConversation.type === 'parent' ? 'primary' : 'secondary'}
                      variant="outlined"
                    />
                  </Box>
                </Box>
                <Box>
                  <Tooltip title="Archive">
                    <IconButton>
                      <ArchiveIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Mark as read">
                    <IconButton>
                      <MarkReadIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton>
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Paper>

              {/* Chat messages */}
              <Box
                sx={{
                  flexGrow: 1,
                  overflow: 'auto',
                  bgcolor: theme.palette.background.default,
                  p: 2,
                }}
              >
                {selectedConversation.messages.map((message: {
                  id: number;
                  senderId: number;
                  text: string;
                  timestamp: string;
                  attachment?: { name: string; size: string };
                }) => {
                  const isUserMessage = message.senderId === 1; // Assuming 1 is the teacher's ID

                  return (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: isUserMessage ? 'flex-end' : 'flex-start',
                          mb: 2,
                        }}
                      >
                        {!isUserMessage && (
                          <Avatar
                            sx={{
                              width: 36,
                              height: 36,
                              mr: 1,
                              bgcolor: selectedConversation.type === 'parent'
                                ? theme.palette.primary.main
                                : theme.palette.secondary.main,
                            }}
                          >
                            {getInitials(selectedConversation.name)}
                          </Avatar>
                        )}
                        <Box
                          sx={{
                            maxWidth: '70%',
                            bgcolor: isUserMessage
                              ? theme.palette.primary.main
                              : theme.palette.background.paper,
                            color: isUserMessage ? 'white' : theme.palette.text.primary,
                            borderRadius: 2,
                            p: 2,
                            ...(isUserMessage
                              ? { borderTopRightRadius: 0 }
                              : { borderTopLeftRadius: 0 }),
                            boxShadow: theme.shadows[1],
                          }}
                        >
                          <Typography variant="body1">{message.text}</Typography>
                          
                          {message.attachment && (
                            <Box
                              sx={{
                                mt: 1,
                                p: 1,
                                borderRadius: 1,
                                bgcolor: isUserMessage
                                  ? 'rgba(255,255,255,0.1)'
                                  : theme.palette.background.default,
                                display: 'flex',
                                alignItems: 'center',
                              }}
                            >
                              <AttachFileIcon fontSize="small" sx={{ mr: 1 }} />
                              <Typography variant="body2" sx={{ flexGrow: 1 }}>
                                {message.attachment.name}
                              </Typography>
                              <Typography variant="caption" color={isUserMessage ? 'rgba(255,255,255,0.7)' : 'text.secondary'}>
                                {message.attachment.size}
                              </Typography>
                            </Box>
                          )}
                          
                          <Typography 
                            variant="caption" 
                            display="block" 
                            sx={{ 
                              mt: 0.5, 
                              textAlign: 'right',
                              color: isUserMessage 
                                ? 'rgba(255,255,255,0.7)' 
                                : theme.palette.text.secondary,
                            }}
                          >
                            {format(new Date(message.timestamp), 'h:mm a')}
                          </Typography>
                        </Box>
                        {isUserMessage && (
                          <Avatar
                            sx={{
                              width: 36,
                              height: 36,
                              ml: 1,
                              bgcolor: theme.palette.primary.dark,
                            }}
                          >
                            TC
                          </Avatar>
                        )}
                      </Box>
                    </motion.div>
                  );
                })}
              </Box>

              {/* Chat input */}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderTop: `1px solid ${theme.palette.divider}`,
                  bgcolor: theme.palette.background.paper,
                  borderBottomLeftRadius: { xs: 0, md: 4 },
                  borderBottomRightRadius: 4,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <TextField
                    fullWidth
                    multiline
                    maxRows={4}
                    placeholder="Type a message..."
                    variant="outlined"
                    value={newMessage}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewMessage(e.target.value)}
                    onKeyPress={(e: React.KeyboardEvent<HTMLInputElement>) => handleInputKeyPress(e)}
                  />
                  <Box sx={{ display: 'flex', ml: 1 }}>
                    <IconButton color="primary" sx={{ mr: 1 }}>
                      <AttachFileIcon />
                    </IconButton>
                    <IconButton color="primary" sx={{ mr: 1 }}>
                      <EmojiIcon />
                    </IconButton>
                    <Button
                      variant="contained"
                      endIcon={<SendIcon />}
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim()}
                    >
                      Send
                    </Button>
                  </Box>
                </Box>
              </Paper>
            </>
          ) : (
            <Paper
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                bgcolor: theme.palette.background.default,
                borderRadius: { xs: 0, md: 4 },
                p: 4,
              }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <Box sx={{ textAlign: 'center' }}>
                  <SendIcon
                    sx={{
                      fontSize: 60,
                      color: theme.palette.primary.main,
                      opacity: 0.6,
                      mb: 2,
                    }}
                  />
                  <Typography variant="h5" gutterBottom>
                    Select a conversation
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Choose a conversation from the list or start a new message
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                  >
                    New Message
                  </Button>
                </Box>
              </motion.div>
            </Paper>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default TeacherMessages; 