package com.testdb.user;

import com.testdb.auth.AuthException;
import com.testdb.auth.UserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/me")
public class MeController {

    private final UserRepository userRepository;

    public MeController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<Map<String, String>> me(@AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            throw new AuthException("No autenticado");
        }
        User user = userRepository.findById(principal.getUserId())
                .orElseThrow(() -> new AuthException("Usuario no encontrado"));
        return ResponseEntity.ok(Map.of(
                "userId", principal.getUserId(),
                "email", user.getEmail(),
                "name", user.getName(),
                "dateOfBirth", user.getDateOfBirth() != null ? user.getDateOfBirth().toString() : ""
        ));
    }
}
