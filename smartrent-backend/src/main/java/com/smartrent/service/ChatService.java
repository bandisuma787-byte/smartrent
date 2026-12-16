
package com.smartrent.service;

import com.smartrent.entity.Message;
import com.smartrent.entity.User;
import com.smartrent.repository.MessageRepository;
import com.smartrent.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ChatService {

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private UserRepository userRepository;

    public Message sendMessage(Long senderId, Long receiverId, String content) {

        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new IllegalArgumentException("Sender not found"));

        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() -> new IllegalArgumentException("Receiver not found"));

        Message message = new Message();

        message.setSender(sender);
        message.setReceiver(receiver);
        message.setMessage(content);
        message.setRead(false);

        return messageRepository.save(message);
    }

    public List<Message> getConversation(Long senderId, Long receiverId) {

        List<Message> sent =
                messageRepository.findBySenderIdAndReceiverId(senderId, receiverId);

        List<Message> received =
                messageRepository.findBySenderIdAndReceiverId(receiverId, senderId);

        sent.addAll(received);

        sent.sort((a, b) -> a.getSentAt().compareTo(b.getSentAt()));

        return sent;
    }

    public List<Message> getReceivedMessages(Long userId) {
        return messageRepository.findByReceiverId(userId);
    }
}
