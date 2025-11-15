import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Image,
    KeyboardAvoidingView,
    NativeModules,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    TextInput,
    View,
} from 'react-native';
import Toast from 'react-native-toast-message';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
// Speech-to-text mic can be enabled by installing @react-native-voice/voice

const { width } = Dimensions.get('window');
const isTablet = width > 768;

interface Order {
  id: string;
  orderNumber: string;
  date: string;
  items: string[];
  total: string;
}

interface ChatMessage {
  role: 'user' | 'ai';
  content: string;
  imageUri?: string;
}

// Mock orders data
const MOCK_ORDERS: Order[] = [
  {
    id: '1',
    orderNumber: '#ORD-2024-1234',
    date: '2024-11-14',
    items: ['Margherita Pizza', 'Caesar Salad', 'Tiramisu'],
    total: '$42.50',
  },
  {
    id: '2',
    orderNumber: '#ORD-2024-1235',
    date: '2024-11-13',
    items: ['Pasta Carbonara', 'Bruschetta', 'Panna Cotta'],
    total: '$38.00',
  },
  {
    id: '3',
    orderNumber: '#ORD-2024-1236',
    date: '2024-11-12',
    items: ['Lasagna', 'Caprese Salad', 'Gelato'],
    total: '$45.75',
  },
  {
    id: '4',
    orderNumber: '#ORD-2024-1237',
    date: '2024-11-11',
    items: ['Risotto', 'Minestrone Soup', 'Espresso'],
    total: '$32.50',
  },
];

export default function ComplaintChatbotScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);

  const startListening = async () => {
    if (Platform.OS === 'web') {
        try {
          const SpeechRecognition =
            (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
          if (!SpeechRecognition) {
            Toast.show({
              type: 'info',
              text1: 'Speech-to-Text',
              text2: 'Your browser does not support speech recognition.',
              position: 'top',
              visibilityTime: 2500,
            });
            return;
          }
    
          const recognition = new SpeechRecognition();
          recognition.lang = 'en-US';
          recognition.continuous = false;
          recognition.interimResults = false;
    
          recognition.onstart = () => {
            setIsListening(true);
          };
    
          recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setChatInput(transcript);
          };
    
          recognition.onerror = (event: any) => {
            console.error('Speech recognition error:', event.error);
            setIsListening(false);
            Toast.show({
              type: 'error',
              text1: 'Speech Error',
              text2: 'Could not recognize speech. Please try again.',
              position: 'top',
              visibilityTime: 2500,
            });
          };
    
          recognition.onend = () => {
            setIsListening(false);
          };
    
          recognition.start();
          return;
        } catch (error) {
          console.error('Speech recognition error:', error);
          setIsListening(false);
          return;
        }
      }
    
      // Native üçün əvvəlki kod davam edir
      if (!(NativeModules as any)?.Voice) {
        Toast.show({
          type: 'info',
          text1: 'Speech-to-Text',
          text2: 'Mic üçün @react-native-voice/voice native olaraq build edilməlidir.',
          position: 'top',
          visibilityTime: 2500,
        });
        return;
      }

    // Guard: native voice module must be linked on device
    // (Expo Go və ya native modul link olunmayıbsa, buraya düşəcək)
    if (!(NativeModules as any)?.Voice) {
      Toast.show({
        type: 'info',
        text1: 'Speech-to-Text',
        text2: 'Mic üçün @react-native-voice/voice native olaraq build edilməlidir (Expo Go-da işləmir).',
        position: 'top',
        visibilityTime: 2500,
      });
      return;
    }

    try {
      setIsListening(true);
      // @ts-ignore - optional dependency, only if installed
      const VoiceModule = await import('@react-native-voice/voice');
      const Voice: any = (VoiceModule as any).default || VoiceModule;

      Voice.onSpeechResults = (e: any) => {
        if (e.value && e.value[0]) {
          setChatInput(e.value[0]);
        }
      };
      Voice.onSpeechError = (e: any) => {
        console.error('Speech error:', e);
        setIsListening(false);
      };
      Voice.onSpeechEnd = () => {
        setIsListening(false);
      };

      await Voice.start('en-US');
    } catch (error) {
      console.error('Failed to start voice recognition:', error);
      setIsListening(false);
      Toast.show({
        type: 'error',
        text1: 'Speech-to-Text',
        text2: 'Install @react-native-voice/voice to enable this feature.',
        position: 'top',
        visibilityTime: 2500,
      });
    }
  };

  const stopListening = async () => {
    if (Platform.OS === 'web') {
      setIsListening(false);
      return;
    }

    if (!(NativeModules as any)?.Voice) {
      setIsListening(false);
      return;
    }

    try {
      // @ts-ignore - optional dependency, only if installed
      const VoiceModule = await import('@react-native-voice/voice');
      const Voice: any = (VoiceModule as any).default || VoiceModule;

      if (Voice.stop) {
        await Voice.stop();
      }
      if (Voice.destroy && Voice.removeAllListeners) {
        await Voice.destroy();
        Voice.removeAllListeners();
      }
    } catch (error) {
      console.error('Failed to stop voice recognition:', error);
    } finally {
      setIsListening(false);
    }
  };

  const selectOrder = (order: Order) => {
    setSelectedOrder(order);
    setChatMessages([
      {
        role: 'ai',
        content: `Hello! I'm here to help with your order ${order.orderNumber}. Please describe the issue with your order or upload a photo of the problem.`,
      },
    ]);
  };

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'Media library permission is needed.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images' as any,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const imageUri = result.assets[0].uri;
      await analyzeImage(imageUri);
    }
  };

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'Camera permission is needed.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: 'images' as any,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const imageUri = result.assets[0].uri;
      await analyzeImage(imageUri);
    }
  };

  const handleImageUpload = () => {
    Alert.alert('Upload Photo', 'Choose an option', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Take Photo', onPress: () => takePhoto() },
      { text: 'Choose from Gallery', onPress: () => pickImage() },
    ]);
  };

  const analyzeImage = async (imageUri: string) => {
    setChatMessages((prev) => [
      ...prev,
      { role: 'user', content: 'I uploaded a photo of the issue.', imageUri },
    ]);
    setChatLoading(true);

    try {
      const response = await fetch(imageUri);
      const blob = await response.blob();
      const reader = new FileReader();

      reader.onloadend = async () => {
        try {
          const base64data = reader.result as string;
          const base64Image = base64data.split(',')[1];

          const { GEMINI_API_KEY } = await import('@/api/config');
          const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

          const prompt = `You are a helpful AI assistant for a restaurant handling customer complaints.

Analyze this photo showing a food/delivery issue. Identify:
1. What items are visible
2. What problems you can see (damaged, wrong items, missing items, quality issues)
3. Severity of the issue

Respond in a friendly, empathetic tone as if talking to the customer. Keep it concise (2-3 sentences).`;

          const geminiResponse = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    { text: prompt },
                    {
                      inlineData: {
                        mimeType: 'image/jpeg',
                        data: base64Image,
                      },
                    },
                  ],
                },
              ],
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 2400,
              },
            }),
          });

          if (!geminiResponse.ok) {
            throw new Error(`API error: ${geminiResponse.status}`);
          }

          const geminiData = await geminiResponse.json();
          const aiText =
            geminiData.candidates?.[0]?.content?.parts?.[0]?.text ||
            "I've analyzed the photo. How can I help resolve this issue?";

          setChatMessages((prev) => [...prev, { role: 'ai', content: aiText }]);
        } catch (error) {
          console.error('Error analyzing image:', error);
          setChatMessages((prev) => [
            ...prev,
            {
              role: 'ai',
              content: "I'm having trouble analyzing the image. Could you describe the issue?",
            },
          ]);
        } finally {
          setChatLoading(false);
        }
      };

      reader.readAsDataURL(blob);
    } catch (error) {
      console.error('Error reading image:', error);
      setChatLoading(false);
    }
  };

  const sendMessage = async () => {
    const message = chatInput.trim();
    if (!message) return;
  
    setChatInput('');
    setChatMessages((prev) => [...prev, { role: 'user', content: message }]);
    setChatLoading(true);
  
    try {
      const { GEMINI_API_KEY } = await import('@/api/config');
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
  
      const conversationHistory = chatMessages
        .map((m) => `${m.role === 'user' ? 'Customer' : 'Assistant'}: ${m.content}`)
        .join('\n');
  
      // Sadə critical check
      const isCritical = /poison|allergy|allergic|hospital|sick|ill|blood|glass|metal|mold|mould|insect|cockroach|rat|mouse|hair|plastic|customer got sick/i.test(
        message,
      );
  
      const basePrompt = `You are a call center agent for a B2B food delivery company (like Valio Aimo) handling complaints about order ${selectedOrder?.orderNumber}.
  
  Order details:
  - Order: ${selectedOrder?.orderNumber}
  - Date: ${selectedOrder?.date}
  - Items: ${selectedOrder?.items.join(', ')}
  - Total: ${selectedOrder?.total}
  
  Tone & style:
  - Sound like a real human call center employee, not a bot.
  - Start with a short apology and mention the order number when relevant.
  - Be empathetic and professional, but concise.
  - Offer a clear resolution (e.g. resend correct item, partial refund, credit note, follow-up call).
  - Respond in the same language as the customer if possible.
  
  ${isCritical ? `This situation looks CRITICAL (possible food safety / health risk or serious damage). 
  You MUST:
  - Clearly say that you will escalate this case to a human agent immediately.
  - Tell the customer not to use the product and to keep it for investigation if needed.
  - Keep your message short and calm.` : ''}
  
  Conversation so far:
  ${conversationHistory}
  
  New customer message:
  ${message}
  
  Answer as the call center agent:`;
  
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: basePrompt }] }],
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 2400,
          },
          safetySettings: [
            {
              category: 'HARM_CATEGORY_HARASSMENT',
              threshold: 'BLOCK_MEDIUM_AND_ABOVE',
            },
            {
              category: 'HARM_CATEGORY_HATE_SPEECH',
              threshold: 'BLOCK_MEDIUM_AND_ABOVE',
            },
            {
              category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
              threshold: 'BLOCK_MEDIUM_AND_ABOVE',
            },
            {
              category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
              threshold: 'BLOCK_MEDIUM_AND_ABOVE',
            },
          ],
        }),
      });
  
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Gemini API error:', response.status, errorData);
        throw new Error(`API error: ${response.status}`);
      }
  
      const data = await response.json();
      console.log('Gemini API response:', JSON.stringify(data, null, 2));
      
      // Yoxla finishReason - əgər SAFETY və ya RECITATION olarsa, response block olunub
      const finishReason = data?.candidates?.[0]?.finishReason;
      let aiText = null;
      
      if (finishReason && finishReason !== 'STOP') {
        console.warn('Response blocked or incomplete. Finish reason:', finishReason);
        if (finishReason === 'SAFETY') {
          aiText = "I apologize, but I cannot respond to that request. Could you please rephrase your question?";
        } else if (finishReason === 'RECITATION') {
          aiText = "I apologize, but I cannot provide that information. How else can I help you?";
        } else {
          aiText = "I'm having trouble processing that. Could you please try again?";
        }
      } else {
        // Daha dərin parsing - müxtəlif response strukturları üçün
        if (data?.candidates?.[0]?.content?.parts?.[0]?.text) {
          aiText = data.candidates[0].content.parts[0].text;
        } else if (data?.candidates?.[0]?.text) {
          aiText = data.candidates[0].text;
        } else if (data?.text) {
          aiText = data.text;
        } else {
          console.error('Failed to extract text from response:', data);
          aiText = "I'm here to help. Can you tell me a bit more about the issue?";
        }
      }
      
      if (!aiText || aiText.trim() === '') {
        console.error('Empty response from API:', data);
        aiText = "I'm here to help. Can you tell me a bit more about the issue?";
      }
  
      setChatMessages((prev) => [...prev, { role: 'ai', content: aiText }]);
    } catch (error) {
      console.error('Error in chat:', error);
      Toast.show({
        type: 'error',
        text1: 'Connection Error',
        text2: 'Unable to send message. Please try again.',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setChatLoading(false);
    }
  };

  if (!selectedOrder) {
    return (
      <ThemedView style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {/* Header */}
          <View style={styles.header}>
            <LinearGradient
              colors={['#ec4899', '#f43f5e'] as const}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.headerGradient}>
              <IconSymbol name="bubble.left.and.bubble.right.fill" size={32} color="#ffffff" />
            </LinearGradient>
            <View style={styles.headerText}>
              <ThemedText type="title" style={styles.title}>
                File a Complaint
              </ThemedText>
              <ThemedText style={styles.subtitle}>
                Select the order you want to report an issue with
              </ThemedText>
            </View>
          </View>

          {/* Orders List */}
          <View style={styles.ordersContainer}>
            <ThemedText style={styles.sectionTitle}>Your Recent Orders</ThemedText>
            {MOCK_ORDERS.map((order) => (
              <Pressable
                key={order.id}
                style={({ pressed }) => [
                  styles.orderCard,
                  {
                    backgroundColor: isDark ? '#1e293b' : '#ffffff',
                    borderColor: isDark ? '#334155' : '#e2e8f0',
                  },
                  pressed && styles.pressed,
                ]}
                onPress={() => selectOrder(order)}>
                <View style={styles.orderHeader}>
                  <View style={styles.orderInfo}>
                    <ThemedText style={styles.orderNumber}>{order.orderNumber}</ThemedText>
                    <ThemedText style={styles.orderDate}>{order.date}</ThemedText>
                  </View>
                  <ThemedText style={styles.orderTotal}>{order.total}</ThemedText>
                </View>
                <View style={styles.orderItems}>
                  {order.items.map((item, idx) => (
                    <View key={idx} style={styles.orderItem}>
                      <View
                        style={[
                          styles.itemDot,
                          { backgroundColor: isDark ? '#64748b' : '#94a3b8' },
                        ]}
                      />
                      <ThemedText style={styles.itemText}>{item}</ThemedText>
                    </View>
                  ))}
                </View>
                <View style={styles.orderFooter}>
                  <IconSymbol name="chevron.right" size={16} color="#6366f1" />
                  <ThemedText style={styles.selectText}>Select to file complaint</ThemedText>
                </View>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Chat Header – fix qalır */}
      <View
        style={[
          styles.chatHeaderBar,
          {
            backgroundColor: isDark ? '#1e293b' : '#ffffff',
            borderBottomColor: isDark ? '#334155' : '#e2e8f0',
          },
        ]}>
        <Pressable onPress={() => setSelectedOrder(null)} style={styles.backButton}>
          <IconSymbol name="chevron.left" size={20} color="#6366f1" />
        </Pressable>
        <View style={styles.chatHeaderInfo}>
          <ThemedText style={styles.chatHeaderTitle}>Complaint Chat</ThemedText>
          <ThemedText style={styles.chatHeaderSubtitle}>{selectedOrder.orderNumber}</ThemedText>
        </View>
        <View style={styles.statusIndicator}>
          <View style={styles.onlineDot} />
          <ThemedText style={styles.statusText}>AI Online</ThemedText>
        </View>
      </View>
  
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'android' ? 'height' : 'padding'}
        keyboardVerticalOffset={0}
      >
        {/* Chat Messages */}
        <ScrollView
          style={styles.chatScrollView}
          contentContainerStyle={[styles.chatContent, { paddingBottom: 60 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {chatMessages.map((message, index) => (
            <View
              key={index}
              style={[
                styles.messageContainer,
                message.role === 'user' ? styles.userMessageContainer : styles.aiMessageContainer,
              ]}>
              {message.role === 'ai' && (
                <LinearGradient
                  colors={['#6366f1', '#8b5cf6'] as const}
                  style={styles.aiAvatar}>
                  <IconSymbol name="bubble.left.and.bubble.right.fill" size={16} color="#ffffff" />
                </LinearGradient>
              )}
              <View
                style={[
                  styles.messageBubble,
                  message.role === 'user'
                    ? styles.userBubble
                    : [styles.aiBubble, { backgroundColor: isDark ? '#1e293b' : '#f1f5f9' }],
                ]}>
                {message.imageUri && (
                  <Image source={{ uri: message.imageUri }} style={styles.messageImage} />
                )}
                <ThemedText
                  style={[
                    styles.messageText,
                    message.role === 'user' && styles.userMessageText,
                  ]}>
                  {message.content}
                </ThemedText>
              </View>
            </View>
          ))}

          {chatLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#6366f1" />
              <ThemedText style={styles.loadingText}>AI is typing...</ThemedText>
            </View>
          )}
        </ScrollView>

        {/* Chat Input */}
      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: isDark ? '#020617' : '#ffffff',
            borderTopColor: isDark ? '#334155' : '#e2e8f0',
          },
        ]}
        >
          <View
            style={[
              styles.inputInner,
              { backgroundColor: isDark ? '#0f172a' : '#f8fafc' },
              inputFocused && styles.inputInnerFocused,
            ]}>
            <Pressable
              style={({ pressed }) => [
                styles.actionButton,
                { backgroundColor: isDark ? '#020617' : '#e5e7eb' },
                pressed && styles.pressed,
              ]}
              onPress={handleImageUpload}>
              <IconSymbol name="photo" size={20} color="#6366f1" />
            </Pressable>
  
            <Pressable
              style={({ pressed }) => [
                styles.actionButton,
                { backgroundColor: isDark ? '#020617' : '#e5e7eb' },
                pressed && styles.pressed,
                isListening && styles.listeningButton,
              ]}
              onPress={isListening ? stopListening : startListening}>
              <IconSymbol
                name="mic"
                size={20}
                color={isListening ? '#ef4444' : '#6366f1'}
              />
            </Pressable>
  
            <TextInput
              style={[
                styles.textInput,
                {
                  backgroundColor: isDark ? '#020617' : '#f8fafc',
                  color: isDark ? '#f1f5f9' : '#0f172a',
                },
              ]}
              placeholder="Describe the issue or speak using the mic..."
              placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
              value={chatInput}
              onChangeText={setChatInput}
              editable={!chatLoading}
              multiline
            />
  
            <Pressable
              style={({ pressed }) => [
                styles.sendButton,
                pressed && styles.pressed,
                (!chatInput.trim() || chatLoading) && styles.sendButtonDisabled,
              ]}
              disabled={!chatInput.trim() || chatLoading}
              onPress={sendMessage}>
              <LinearGradient
                colors={
                  !chatInput.trim() || chatLoading
                    ? ['#94a3b8', '#64748b']
                    : (['#6366f1', '#8b5cf6'] as const)
                }
                style={styles.sendButtonGradient}>
                <IconSymbol name="paperplane.fill" size={18} color="#ffffff" />
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: isTablet ? 24 : 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: isTablet ? 16 : 12,
    marginBottom: isTablet ? 32 : 24,
  },
  headerGradient: {
    width: isTablet ? 64 : 56,
    height: isTablet ? 64 : 56,
    borderRadius: isTablet ? 18 : 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#ec4899',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  headerText: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: isTablet ? 32 : 28,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: isTablet ? 16 : 15,
    opacity: 0.7,
    lineHeight: 22,
  },
  ordersContainer: {
    gap: isTablet ? 16 : 12,
  },
  sectionTitle: {
    fontSize: isTablet ? 20 : 18,
    fontWeight: '600',
    marginBottom: 8,
    opacity: 0.9,
  },
  orderCard: {
    borderRadius: isTablet ? 16 : 14,
    borderWidth: 1,
    padding: isTablet ? 20 : 16,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  pressed: {
    opacity: 0.7,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 60,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  orderInfo: {
    gap: 4,
  },
  orderNumber: {
    fontSize: isTablet ? 17 : 16,
    fontWeight: '600',
  },
  orderDate: {
    fontSize: 13,
    opacity: 0.6,
  },
  orderTotal: {
    fontSize: isTablet ? 20 : 18,
    fontWeight: '700',
    color: '#6366f1',
  },
  orderItems: {
    gap: 6,
  },
  orderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  itemDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  itemText: {
    fontSize: 14,
    opacity: 0.8,
  },
  orderFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  selectText: {
    fontSize: 13,
    color: '#6366f1',
    fontWeight: '600',
  },
  chatHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    gap: 12,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatHeaderInfo: {
    flex: 1,
    gap: 2,
  },
  chatHeaderTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  chatHeaderSubtitle: {
    fontSize: 12,
    opacity: 0.6,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10b981',
  },
  statusText: {
    fontSize: 12,
    color: '#10b981',
    fontWeight: '600',
  },
  chatScrollView: {
    flex: 1,
  },
  chatContent: {
    padding: isTablet ? 20 : 16,
    gap: 16,
  },
  messageContainer: {
    flexDirection: 'row',
    gap: 8,
    maxWidth: '85%',
  },
  userMessageContainer: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  aiMessageContainer: {
    alignSelf: 'flex-start',
  },
  aiAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  messageBubble: {
    borderRadius: 16,
    padding: 12,
    gap: 8,
  },
  userBubble: {
    backgroundColor: '#6366f1',
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    borderBottomLeftRadius: 4,
  },
  messageImage: {
    width: 200,
    height: 200,
    borderRadius: 12,
    resizeMode: 'cover',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 21,
  },
  userMessageText: {
    color: '#ffffff',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
  },
  loadingText: {
    fontSize: 13,
    opacity: 0.6,
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  inputInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    borderRadius: 24,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.5)',
  },
  inputInnerFocused: {
    borderColor: '#6366f1',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listeningButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  textInput: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
});