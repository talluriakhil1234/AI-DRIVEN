import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';
import { products } from './data/products';
import '../styles/Chatbot.css';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Welcome to our store! I'm your professional shopping consultant. I can assist you with product recommendations, order inquiries, and provide detailed information about our current inventory. How may I assist you today?",
      sender: 'bot',
      timestamp: new Date(),
      showQuickActions: true
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll to bottom when new messages are added
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Product recommendation helpers
  const getRandomProducts = (count = 3) => {
    const shuffled = [...products].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  };

  const getProductsByCategory = (category, count = 3) => {
    return products
      .filter(product => product.category.toLowerCase().includes(category.toLowerCase()))
      .slice(0, count);
  };

  const getProductsByKeywords = (keywords, count = 3) => {
    const keywordsArray = Array.isArray(keywords) ? keywords : [keywords];
    
    return products
      .filter(product => {
        const searchText = `${product.name} ${product.description} ${product.category} ${product.brand}`.toLowerCase();
        return keywordsArray.some(keyword => 
          searchText.includes(keyword.toLowerCase())
        );
      })
      .slice(0, count);
  };

  const getProductsBySpecificType = (userQuery, count = 5) => {
    const query = userQuery.toLowerCase();
    
    // Jewelry products (bangles and rings)
    if (query.includes('bangles') || query.includes('bangle')) {
      return getProductsByKeywords(['bangles'], count);
    }
    
    if (query.includes('rings') || query.includes('ring')) {
      return getProductsByKeywords(['rings'], count);
    }
    
    if (query.includes('jewelry') || query.includes('jewellery')) {
      return getProductsByCategory('Jewelry', count);
    }
    
    // Electronics - MacBook
    if (query.includes('macbook') || query.includes('laptop') || query.includes('computer')) {
      return getProductsByKeywords(['MacBook M4 Air', 'macbook'], count);
    }
    
    // Electronics - AirPods  
    if (query.includes('airpods') || query.includes('air pods') || query.includes('earbuds') || 
        query.includes('headphones') || query.includes('audio')) {
      return getProductsByKeywords(['Air Pods Pro 3', 'airpods'], count);
    }
    
    // Footwear - Nike shoes
    if (query.includes('shoes') || query.includes('sneakers') || query.includes('nike') || 
        query.includes('airforce') || query.includes('air force')) {
      return getProductsByKeywords(['nyke airforce1', 'nike', 'shoes'], count);
    }
    
    // General category searches
    if (query.includes('electronics') || query.includes('tech')) {
      return getProductsByCategory('Electronics', count);
    }
    
    if (query.includes('footwear') || query.includes('foot wear')) {
      return getProductsByCategory('Footwear', count);
    }
    
    // Default fallback - try general keyword search
    const words = query.split(' ').filter(word => word.length > 2);
    if (words.length > 0) {
      return getProductsByKeywords(words, count);
    }
    
    return [];
  };

  const getProductsByPriceRange = (minPrice, maxPrice, count = 3) => {
    return products
      .filter(product => product.price >= minPrice && product.price <= maxPrice)
      .slice(0, count);
  };

  const formatProductRecommendations = (recommendedProducts, intro = "Based on our current inventory, here are the products that match your request:") => {
    if (recommendedProducts.length === 0) {
      return "I apologize, but we currently do not have any products matching your specific request in our inventory. Please browse our available categories or contact our customer service team for assistance with alternative options.";
    }

    let response = intro + "\n\n";
    recommendedProducts.forEach((product, index) => {
      response += `${index + 1}. 🛍️ **${product.name}**\n`;
      response += `💰 Price: $${product.price}\n`;
      response += `📝 Description: ${product.description}\n`;
      response += `🏷️ Category: ${product.category}\n`;
      response += `🏢 Brand: ${product.brand}\n`;
      response += `${'─'.repeat(40)}\n\n`;
    });
    response += "Would you like additional details about any of these products or assistance with your purchase? I'm here to help.";
    return response;
  };

  // Predefined responses for common ecommerce queries
  const getBotResponse = (userMessage) => {
    const message = userMessage.toLowerCase();
    
    // Product-related queries with specific recommendations
    if (message.includes('recommend') || message.includes('suggest') || message.includes('best') || 
        message.includes('show') || message.includes('find') || message.includes('looking for')) {
      
      // First try specific product type matching from inventory
      const specificProducts = getProductsBySpecificType(message, 3);
      if (specificProducts.length > 0) {
        return formatProductRecommendations(specificProducts, "Based on your inquiry, here are our available products that match your requirements:");
      }
      
      // Category-based recommendations from available inventory
      if (message.includes('electronics') || message.includes('tech') || message.includes('gadget')) {
        return formatProductRecommendations(getProductsByCategory('Electronics'), "Our current electronics inventory includes:");
      }
      if (message.includes('jewelry') || message.includes('jewellery') || message.includes('accessories')) {
        return formatProductRecommendations(getProductsByCategory('Jewelry'), "Our jewelry collection features:");
      }
      if (message.includes('footwear') || message.includes('shoes') || message.includes('sneakers')) {
        return formatProductRecommendations(getProductsByCategory('Footwear'), "Our footwear selection:");
      }
      if (message.includes('budget') || message.includes('affordable') || message.includes('cheap')) {
        return formatProductRecommendations(getProductsByPriceRange(0, 100), "Our budget-friendly options under $100:");
      }
      if (message.includes('premium') || message.includes('expensive') || message.includes('luxury')) {
        return formatProductRecommendations(getProductsByPriceRange(200, 2000), "Our premium product selection:");
      }
      
      // Default recommendations if no specific match
      return formatProductRecommendations(getRandomProducts(3), "Here are some popular products from our current inventory:");
    }
    
    // General product queries with specific matching
    if (message.includes('product') || message.includes('item') || message.includes('buy') || message.includes('shop') || message.includes('purchase')) {
      
      // Try specific product matching first from inventory
      const specificProducts = getProductsBySpecificType(message, 4);
      if (specificProducts.length > 0) {
        return formatProductRecommendations(specificProducts, "Here are the available products from our inventory that match your search:");
      }
      
      // Category fallbacks from available inventory
      if (message.includes('electronics') || message.includes('laptop') || message.includes('macbook') || message.includes('airpods')) {
        return formatProductRecommendations(getProductsByCategory('Electronics'), "Browse our electronics department:");
      }
      if (message.includes('jewelry') || message.includes('bangles') || message.includes('rings')) {
        return formatProductRecommendations(getProductsByCategory('Jewelry'), "Explore our jewelry collection:");
      }
      if (message.includes('shoes') || message.includes('footwear') || message.includes('nike')) {
        return formatProductRecommendations(getProductsByCategory('Footwear'), "Check out our footwear selection:");
      }
      
      return formatProductRecommendations(getRandomProducts(4), "Browse our featured products from current inventory:");
    }

    // Direct product search - when user mentions specific product types
    const specificProducts = getProductsBySpecificType(message, 3);
    if (specificProducts.length > 0) {
      return formatProductRecommendations(specificProducts, "I found these products in our inventory:");
    }
    
    // Shipping queries
    if (message.includes('ship') || message.includes('delivery') || message.includes('tracking')) {
      return "We provide professional shipping services with multiple delivery options. Standard delivery takes 3-5 business days, while express delivery is available in 1-2 business days. Once your order ships, you'll receive tracking information to monitor your package status through your customer dashboard.";
    }
    
    // Returns/refunds
    if (message.includes('return') || message.includes('refund') || message.includes('exchange')) {
      return "We maintain a customer-friendly 30-day return policy for items in original condition. For detailed return procedures and to initiate a return, please visit our Returns & Refunds page or contact our customer service team for personalized assistance.";
    }
    
    // Payment queries
    if (message.includes('payment') || message.includes('pay') || message.includes('card') || message.includes('checkout')) {
      return "We accept all major credit cards, PayPal, and other secure payment methods. Our checkout process uses industry-standard encryption to ensure your payment information remains completely secure and protected.";
    }
    
    // Account/login help
    if (message.includes('account') || message.includes('login') || message.includes('sign') || message.includes('register')) {
      return "To access your account features, please use the login option in the upper right corner of our website. Creating an account provides benefits including order tracking, purchase history, and personalized recommendations. May I assist you with any specific account-related questions?";
    }
    
    // Size/fit queries
    if (message.includes('size') || message.includes('fit') || message.includes('measurement')) {
      return "For accurate sizing information, please refer to the detailed 'Size Guide' available on each product page. Our sizing charts are designed to help you select the perfect fit. If you're between sizes, our general recommendation is to choose the larger size for optimal comfort.";
    }
    
    // Contact/support
    if (message.includes('contact') || message.includes('support') || message.includes('help') || message.includes('phone') || message.includes('email')) {
      return "Our customer service team is available to assist you through multiple channels. You can reach us via our Contact page, email, or phone. We're committed to providing prompt, professional assistance for all your inquiries.";
    }
    
    // Orders
    if (message.includes('order') || message.includes('purchase') || message.includes('bought')) {
      return "To review your order status and history, please log into your account and visit your Dashboard. There you can access detailed order information, tracking details, and download invoices. Is there a specific order you need assistance with?";
    }
    
    // Deals/discounts
    if (message.includes('deal') || message.includes('discount') || message.includes('sale') || message.includes('offer')) {
      return "Please visit our Seasonal Deals page to view current promotions and special offers. We regularly update our discounts and run promotional campaigns throughout the year. Subscribe to our newsletter to receive notifications about exclusive deals.";
    }
    
    // Business/wholesale
    if (message.includes('business') || message.includes('wholesale') || message.includes('bulk')) {
      return "For business orders and wholesale pricing, please visit our Business Orders page. We offer competitive wholesale rates and dealer registration programs for qualified business customers. Our team can provide customized solutions for your business needs.";
    }
    
    // Greetings
    if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
      return "Hello and welcome to our store! I'm your professional shopping consultant, ready to assist you with product information, order inquiries, shipping details, and any other questions you may have. How may I help you today?";
    }
    
    // Thanks
    if (message.includes('thank') || message.includes('thanks')) {
      return "You're very welcome! It's my pleasure to assist you. Is there anything else I can help you with today? I'm here to ensure you have an excellent shopping experience.";
    }
    
    // Default response
    return "Thank you for your inquiry. I'm here to provide professional assistance with product information from our current inventory, order support, shipping policies, account services, and general inquiries. Please feel free to ask about any of our available products or services. How may I best assist you today?";
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: messages.length + 1,
      text: inputMessage,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate bot thinking time
    setTimeout(() => {
      const botResponse = {
        id: messages.length + 2,
        text: getBotResponse(inputMessage),
        sender: 'bot',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000);
  };

  const handleQuickAction = (actionText) => {
    const userMessage = {
      id: messages.length + 1,
      text: actionText,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    // Simulate bot thinking time
    setTimeout(() => {
      const botResponse = {
        id: messages.length + 2,
        text: getBotResponse(actionText),
        sender: 'bot',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <div className={`chatbot-toggle ${isOpen ? 'open' : ''}`} onClick={toggleChat}>
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="chatbot-container">
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <Bot size={20} />
              <div>
                <h4>Shopping Assistant</h4>
                <span className="online-status">Online</span>
              </div>
            </div>
            <button className="close-btn" onClick={toggleChat}>
              <X size={20} />
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((message) => (
              <div key={message.id} className={`message ${message.sender}`}>
                <div className="message-avatar">
                  {message.sender === 'bot' ? <Bot size={16} /> : <User size={16} />}
                </div>
                <div className="message-content">
                  <div className="message-text">{message.text}</div>
                  <div className="message-time">{formatTime(message.timestamp)}</div>
                  {message.showQuickActions && (
                    <div className="quick-actions">
                      <button className="quick-action-btn" onClick={() => handleQuickAction("Show me jewelry")}>
                        💍 Jewelry
                      </button>
                      <button className="quick-action-btn" onClick={() => handleQuickAction("Electronics products")}>
                        📱 Electronics
                      </button>
                      <button className="quick-action-btn" onClick={() => handleQuickAction("Nike shoes")}>
                        👟 Footwear
                      </button>
                      <button className="quick-action-btn" onClick={() => handleQuickAction("MacBook laptop")}>
                        💻 MacBook
                      </button>
                      <button className="quick-action-btn" onClick={() => handleQuickAction("AirPods earbuds")}>
                        🎧 AirPods
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="message bot">
                <div className="message-avatar">
                  <Bot size={16} />
                </div>
                <div className="message-content">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chatbot-input">
            <input
              ref={inputRef}
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="message-input"
            />
            <button onClick={handleSendMessage} className="send-btn">
              <Send size={18} />
            </button>
          </div>

          {/* Quick Actions */}
          <div className="quick-actions">
            <button 
              onClick={() => setInputMessage("How can I track my order?")}
              className="quick-action-btn"
            >
              Track Order
            </button>
            <button 
              onClick={() => setInputMessage("What's your return policy?")}
              className="quick-action-btn"
            >
              Returns
            </button>
            <button 
              onClick={() => setInputMessage("Do you have any deals?")}
              className="quick-action-btn"
            >
              Deals
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;