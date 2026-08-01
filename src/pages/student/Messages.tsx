// @ts-ignore
import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Divider,
  TextField,
  Button,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemButton,
  InputAdornment,
  IconButton,
  Badge,
  Chip,
  Alert,
  LinearProgress,
  useTheme,
  CircularProgress,
  Snackbar,
} from '@mui/material';
import {
  Send as SendIcon,
  Search as SearchIcon,
  PersonAdd as PersonAddIcon,
  AttachFile as AttachFileIcon,
  MoreVert as MoreVertIcon,
  AccessTime as AccessTimeIcon,
  FilterList as FilterIcon,
  Email as EmailIcon,
  Close as CloseIcon,
  ArrowBack as ArrowBackIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import api from '../../services/api';
import { format, formatDistanceToNow } from 'date-fns';
import { useAuth } from '../../context/AuthContext';

// Extend User type to include id property
interface User {
  id: string;
  name: string;
  email: string;
  role: 'teacher' | 'staff' | 'student';
  profileImage?: string;
}

// Define message types
interface Message {
  id: string;
  sender: {
    id: string;
    name: string;
    avatar?: string;
    role: 'teacher' | 'staff' | 'student';
  };
  content: string;
  timestamp: string;
  read: boolean;
}

interface Conversation {
  id: string;
  participants: {
    id: string;
    name: string;
    avatar?: string;
    role: 'teacher' | 'staff' | 'student';
  }[];
  lastMessage: Message;
  unreadCount: number;
  subject?: string;
}

const StudentMessages: React.FC = () => {
  const theme = useTheme();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [fetchingMore, setFetchingMore] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Format date relative to today
  const formatMessageDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      if (date.toDateString() === today.toDateString()) {
        return format(date, 'h:mm a');
      } else if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
      } else {
        return format(date, 'MMM d');
      }
    } catch (error) {
      return 'Invalid date';
    }
  };

  // Scroll to bottom of messages when new message is added
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Load conversations
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setLoading(true);
        const response = await api.get('/messages/conversations');
        
        if (response.success) {
          setConversations(response.data as Conversation[]);
          // Auto-select first conversation if available and none is selected
          const conversations = response.data as Conversation[];
          if (conversations.length > 0 && !selectedConversation) {
            setSelectedConversation(conversations[0].id);
          }
        } else {
          setError(response.error || 'Failed to load conversations');
        }
      } catch (err: any) {
        console.error('Error fetching conversations:', err);
        setError(err.message || 'An error occurred while fetching conversations');
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
    
    // Set up polling for new messages every 30 seconds
    const intervalId = setInterval(() => {
      if (!loading) {
        fetchConversations();
      }
    }, 30000);
    
    return () => clearInterval(intervalId);
  }, []);

  // Load messages for a conversation
  useEffect(() => {
    if (!selectedConversation) return;

    const fetchMessages = async () => {
      try {
        setFetchingMore(true);
        const response = await api.get(`/messages/${selectedConversation}`);
        
        if (response.success) {
          setMessages(response.data as Message[]);
          
          // Mark messages as read
          const messages = response.data as Message[];
          if (messages.some((msg) => !msg.read && msg.sender.id !== user?.id)) {
            markConversationAsRead(selectedConversation);
          }
        } else {
          setError(response.error || 'Failed to load messages');
        }
      } catch (err: any) {
        console.error('Error fetching messages:', err);
        setError(err.message || 'An error occurred while fetching messages');
      } finally {
        setFetchingMore(false);
      }
    };

    fetchMessages();
    
    // Set up polling for new messages in the selected conversation every 10 seconds
    const intervalId = setInterval(() => {
      if (!loading && !fetchingMore) {
        fetchMessages();
      }
    }, 10000);
    
    return () => clearInterval(intervalId);
  }, [selectedConversation, user?.id]);

  // Mark a conversation as read
  const markConversationAsRead = async (conversationId: string) => {
    try {
      await api.put(`/messages/${conversationId}/read`, {});
      
      // Update the local state to show messages as read
      setConversations(prev => prev.map(conv => {
        if (conv.id === conversationId) {
          return {
            ...conv,
            unreadCount: 0,
          };
        }
        return conv;
      }));
    } catch (err: any) {
      console.error('Error marking conversation as read:', err);
    }
  };

  // Filter conversations by search term
  const filteredConversations = conversations.filter(conversation => {
    const matchesName = conversation.participants.some(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    const matchesSubject = conversation.subject ? 
      conversation.subject.toLowerCase().includes(searchTerm.toLowerCase()) : 
      false;
    const matchesContent = conversation.lastMessage.content.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesName || matchesSubject || matchesContent;
  });

  // Handle sending a new message
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;
    
    try {
      setSendingMessage(true);
      
      const response = await api.post(`/messages/${selectedConversation}`, { 
        content: newMessage,
        senderId: user?.id,
      });
      
      if (response.success) {
        // Add the new message to the messages list
        const newMsg = response.data as Message;
        setMessages(prev => [...prev, newMsg]);
        
        // Update last message in conversation list
        setConversations(prev => prev.map(conv => {
          if (conv.id === selectedConversation) {
            return {
              ...conv,
              lastMessage: newMsg,
            };
          }
          return conv;
        }));
        
        setSuccess('Message sent successfully');
      } else {
        setError(response.error || 'Failed to send message');
      }
    } catch (err: any) {
      console.error('Error sending message:', err);
      setError(err.message || 'An error occurred while sending your message');
    } finally {
      setNewMessage('');
      setSendingMessage(false);
    }
  };

  // Handle starting a new conversation
  const handleStartNewConversation = async (recipientId: string, subject?: string) => {
    try {
      setLoading(true);
      
      const response = await api.post('/messages/conversations', {
        participantIds: [user?.id, recipientId],
        subject: subject
      });
      
      if (response.success) {
        // Add the new conversation to the list
        const newConversation = response.data as Conversation;
        setConversations(prev => [newConversation, ...prev]);
        setSelectedConversation(newConversation.id);
        setSuccess('New conversation started');
      } else {
        setError(response.error || 'Failed to start new conversation');
      }
    } catch (err: any) {
      console.error('Error starting new conversation:', err);
      setError(err.message || 'An error occurred while starting new conversation');
    } finally {
      setLoading(false);
    }
  };

  // Handle selecting a conversation
  const handleSelectConversation = (conversationId: string) => {
    setSelectedConversation(conversationId);
    
    // Mark conversation as read if it has unread messages
    const conversation = conversations.find(c => c.id === conversationId);
    if (conversation && conversation.unreadCount > 0) {
      markConversationAsRead(conversationId);
    }
  };

  // Clear any error or success message
  const handleDismissAlert = () => {
    setError(null);
    setSuccess(null);
  };

  if (loading && conversations.length === 0) {
    return (
      <Box sx={{ width: '100%', mt: 4 }}>
        <LinearProgress />
        <Typography variant="body1" sx={{ mt: 2, textAlign: 'center' }}>
          Loading messages...
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="Messages"
        subtitle="Communicate with teachers and staff"
      />

      {error && (
        <Snackbar 
          open={!!error} 
          autoHideDuration={6000} 
          onClose={handleDismissAlert}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert severity="error" onClose={handleDismissAlert} sx={{ width: '100%' }}>
            {error}
          </Alert>
        </Snackbar>
      )}
      
      {success && (
        <Snackbar 
          open={!!success} 
          autoHideDuration={3000} 
          onClose={handleDismissAlert}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert severity="success" onClose={handleDismissAlert} sx={{ width: '100%' }}>
            {success}
          </Alert>
        </Snackbar>
      )}
      
      <Grid container spacing={2} sx={{ mt: 1, height: 'calc(100vh - 220px)' }}>
        {/* Conversation List */}
        <Grid item xs={12} md={4} lg={3}>
          <Card elevation={2} sx={{ borderRadius: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search messages..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: searchTerm && (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setSearchTerm('')}>
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 1 }}
              />
              <Button 
                variant="outlined" 
                size="small" 
                startIcon={<PersonAddIcon />}
                fullWidth
                onClick={() => alert('Feature coming soon: Start a new conversation with a teacher or staff member.')}
              >
                New Message
              </Button>
            </Box>
            <Box sx={{ overflowY: 'auto', flexGrow: 1, position: 'relative' }}>
              {loading && conversations.length > 0 && (
                <LinearProgress sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3 }} />
              )}
              <List disablePadding>
                {filteredConversations.length === 0 ? (
                  <Box sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      {searchTerm ? 'No conversations found matching your search' : 'No conversations yet'}
                    </Typography>
                  </Box>
                ) : (
                  filteredConversations.map((conversation) => (
                    <ListItemButton
                      key={conversation.id}
                      selected={selectedConversation === conversation.id}
                      onClick={() => handleSelectConversation(conversation.id)}
                      sx={{
                        borderLeft: selectedConversation === conversation.id ? 
                          `4px solid ${theme.palette.primary.main}` : 
                          '4px solid transparent',
                        bgcolor: conversation.unreadCount > 0 ? 
                          alpha(theme.palette.primary.light, 0.1) : 
                          'inherit',
                        '&:hover': {
                          bgcolor: alpha(theme.palette.primary.light, 0.1),
                        },
                      }}
                    >
                      <ListItemAvatar>
                        <Badge
                          color="error"
                          badgeContent={conversation.unreadCount}
                          invisible={conversation.unreadCount === 0}
                        >
                          <Avatar
                            alt={conversation.participants[0].name}
                            src={conversation.participants[0].avatar}
                            sx={{
                              bgcolor: conversation.participants[0].role === 'teacher' ? 
                                theme.palette.primary.main : 
                                theme.palette.secondary.main,
                            }}
                          >
                            {conversation.participants[0].name.charAt(0)}
                          </Avatar>
                        </Badge>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography
                              variant="body1"
                              fontWeight={conversation.unreadCount > 0 ? 'bold' : 'regular'}
                              noWrap
                            >
                              {conversation.participants[0].name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {formatMessageDate(conversation.lastMessage.timestamp)}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Box>
                            {conversation.subject && (
                              <Chip
                                label={conversation.subject}
                                size="small"
                                sx={{ 
                                  height: 20, 
                                  fontSize: '0.7rem', 
                                  my: 0.5,
                                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                  color: theme.palette.primary.main,
                                }}
                              />
                            )}
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              fontWeight={conversation.unreadCount > 0 ? 'medium' : 'regular'}
                              noWrap
                            >
                              {conversation.lastMessage.sender.id === user?.id ? (
                                <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center' }}>
                                  <Typography component="span" sx={{ mr: 0.5 }}>You:</Typography>
                                  {conversation.lastMessage.content}
                                </Box>
                              ) : (
                                conversation.lastMessage.content
                              )}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItemButton>
                  ))
                )}
              </List>
            </Box>
          </Card>
        </Grid>

        {/* Message Content */}
        <Grid item xs={12} md={8} lg={9}>
          <Card elevation={2} sx={{ borderRadius: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
            {selectedConversation ? (
              <>
                {/* Conversation Header */}
                <Box sx={{ 
                  p: 2, 
                  borderBottom: `1px solid ${theme.palette.divider}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <IconButton 
                      sx={{ display: { xs: 'inline-flex', md: 'none' }, mr: 1 }}
                      onClick={() => setSelectedConversation(null)}
                    >
                      <ArrowBackIcon />
                    </IconButton>
                    <Avatar
                      alt={conversations.find(c => c.id === selectedConversation)?.participants[0].name}
                      src={conversations.find(c => c.id === selectedConversation)?.participants[0].avatar}
                      sx={{
                        bgcolor: conversations.find(c => c.id === selectedConversation)?.participants[0].role === 'teacher' ? 
                          theme.palette.primary.main : 
                          theme.palette.secondary.main,
                        mr: 1,
                      }}
                    >
                      {conversations.find(c => c.id === selectedConversation)?.participants[0].name.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="h6">
                        {conversations.find(c => c.id === selectedConversation)?.participants[0].name}
                      </Typography>
                      {conversations.find(c => c.id === selectedConversation)?.subject && (
                        <Chip
                          label={conversations.find(c => c.id === selectedConversation)?.subject}
                          size="small"
                          sx={{ 
                            height: 20, 
                            fontSize: '0.7rem',
                            backgroundColor: alpha(theme.palette.primary.main, 0.1),
                            color: theme.palette.primary.main,
                          }}
                        />
                      )}
                    </Box>
                  </Box>
                  <IconButton size="small">
                    <MoreVertIcon />
                  </IconButton>
                </Box>

                {/* Messages */}
                <Box sx={{ 
                  p: 2, 
                  overflowY: 'auto', 
                  flexGrow: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                  position: 'relative',
                }}>
                  {fetchingMore && (
                    <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, display: 'flex', justifyContent: 'center', p: 1 }}>
                      <CircularProgress size={20} />
                    </Box>
                  )}
                  
                  {messages.length === 0 ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                      <EmailIcon sx={{ fontSize: 60, color: theme.palette.grey[300], mb: 2 }} />
                      <Typography variant="body1" color="text.secondary">
                        No messages yet
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Start the conversation by sending a message below
                      </Typography>
                    </Box>
                  ) : (
                    messages.map((message) => (
                      <Box
                        key={message.id}
                        sx={{
                          display: 'flex',
                          flexDirection: message.sender.id === user?.id ? 'row-reverse' : 'row',
                          alignItems: 'flex-start',
                        }}
                      >
                        {message.sender.id !== user?.id && (
                          <Avatar
                            alt={message.sender.name}
                            src={message.sender.avatar}
                            sx={{
                              width: 36,
                              height: 36,
                              bgcolor: message.sender.role === 'teacher' ? 
                                theme.palette.primary.main : 
                                theme.palette.secondary.main,
                              mr: 1,
                            }}
                          >
                            {message.sender.name.charAt(0)}
                          </Avatar>
                        )}
                        <Box
                          sx={{
                            bgcolor: message.sender.id === user?.id ? 
                              theme.palette.primary.main : 
                              theme.palette.grey[100],
                            color: message.sender.id === user?.id ? 
                              theme.palette.primary.contrastText : 
                              theme.palette.text.primary,
                            p: 2,
                            borderRadius: 2,
                            maxWidth: '70%',
                            mb: 1,
                            boxShadow: 1,
                            ml: message.sender.id === user?.id ? 0 : 1,
                            mr: message.sender.id === user?.id ? 1 : 0,
                            position: 'relative',
                          }}
                        >
                          <Typography variant="body1">{message.content}</Typography>
                          <Box 
                            sx={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              justifyContent: 'flex-end',
                              gap: 0.5,
                              mt: 0.5,
                              opacity: 0.7,
                            }}
                          >
                            <Typography 
                              variant="caption" 
                              sx={{ 
                                color: message.sender.id === user?.id ? 
                                  'rgba(255,255,255,0.7)' : 
                                  theme.palette.text.secondary,
                              }}
                            >
                              {format(new Date(message.timestamp), 'h:mm a')}
                            </Typography>
                            {message.sender.id === user?.id && message.read && (
                              <CheckCircleIcon sx={{ fontSize: 12 }} />
                            )}
                          </Box>
                        </Box>
                      </Box>
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </Box>

                {/* Message Input */}
                <Box sx={{ 
                  p: 2, 
                  borderTop: `1px solid ${theme.palette.divider}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}>
                  <IconButton size="small" disabled={sendingMessage}>
                    <AttachFileIcon />
                  </IconButton>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    disabled={sendingMessage}
                    multiline
                    maxRows={3}
                  />
                  <Button
                    variant="contained"
                    color="primary"
                    endIcon={sendingMessage ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim() || sendingMessage}
                  >
                    Send
                  </Button>
                </Box>
              </>
            ) : (
              <Box sx={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                justifyContent: 'center',
                height: '100%',
                p: 4,
              }}>
                <EmailIcon sx={{ fontSize: 60, color: theme.palette.grey[300], mb: 2 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Select a conversation
                </Typography>
                <Typography variant="body2" color="text.secondary" align="center">
                  Choose a conversation from the list or start a new one.
                </Typography>
                <Button 
                  variant="outlined" 
                  startIcon={<PersonAddIcon />}
                  sx={{ mt: 2 }}
                  onClick={() => alert('Feature coming soon: Start a new conversation with a teacher or staff member.')}
                >
                  New Message
                </Button>
              </Box>
            )}
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

// Helper function for theme opacity
const alpha = (color: string, opacity: number): string => {
  return color + Math.round(opacity * 255).toString(16).padStart(2, '0');
};

export default StudentMessages; 