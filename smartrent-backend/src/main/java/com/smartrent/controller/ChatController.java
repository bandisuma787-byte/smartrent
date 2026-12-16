
package com.smartrent.controller;

import com.smartrent.service.ChatService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "http://localhost:5173")
public class ChatController {

    @Autowired
    private ChatService chatService;

    @PostMapping("/send")
    public ResponseEntity<?> sendMessage(
            @RequestParam Long senderId,
            @RequestParam Long receiverId,
            @RequestParam String message) {

        return ResponseEntity.ok(
                chatService.sendMessage(senderId, receiverId, message));
    }

    @GetMapping("/conversation")
    public ResponseEntity<?> getConversation(
            @RequestParam Long senderId,
            @RequestParam Long receiverId) {

        return ResponseEntity.ok(
                chatService.getConversation(senderId, receiverId));
    }

    @GetMapping("/received/{userId}")
    public ResponseEntity<?> getReceivedMessages(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                chatService.getReceivedMessages(userId));
    }
}
