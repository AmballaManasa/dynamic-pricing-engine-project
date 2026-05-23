package com.dynamicpricing.engine.security;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Component
public class JwtUtil {

	private final SecretKey secretKey;
	private final long expiration;

	public JwtUtil(
			@Value("${jwt.secret}") String secret,
			@Value("${jwt.expiration}") long expiration) {

		/*
		 * 🔴 POSSIBLE ERROR: Weak key / runtime exception
		 * Reason:
		 * JWT secret must be at least 256-bit (32+ chars for HS256)
		 *
		 * ❗ If secret is short → you will get:
		 * "WeakKeyException"
		 *
		 * ✅ FIX (application.properties):
		 * jwt.secret must be LONG random string
		 */

		this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
		this.expiration = expiration;
	}

	public String generateToken(String username, String role) {

		Date now = new Date();
		Date expiryDate = new Date(now.getTime() + expiration);

		/*
		 * 🔴 POSSIBLE ISSUE: role not used in authorization
		 * Reason:
		 * Only single role stored as claim.
		 *
		 * ❗ If user has multiple roles → this breaks later.
		 *
		 * ✅ FIX (LATER IMPROVEMENT):
		 * Use List<String> roles instead of single role
		 */

		return Jwts.builder()
				.subject(username)

				/*
				 * 🔴 SECURITY NOTE:
				 * subject = username (OK)
				 * BUT ensure username is UNIQUE (email recommended)
				 */

				.claim("role", role)

				/*
				 * 🔴 COMMON ISSUE:
				 * Spring Security expects "roles" or GrantedAuthorities
				 * If mismatch → @PreAuthorize fails
				 *
				 * ✅ FIX (SECURITY FILTER SIDE):
				 * Convert this "role" into GrantedAuthority
				 * inside JwtFilter
				 */

				.issuedAt(now)
				.expiration(expiryDate)
				.signWith(secretKey)
				.compact();
	}

	public String extractUsername(String token) {

		/*
		 * 🔴 POSSIBLE ERROR: Malformed JWT exception
		 * Reason:
		 * token null / expired / tampered
		 *
		 * ❗ If not handled in filter → 500 error occurs
		 *
		 * ✅ FIX:
		 * Handle exception in JwtFilter (NOT here)
		 */

		return getClaims(token).getSubject();
	}

	public String extractRole(String token) {

		/*
		 * 🔴 POSSIBLE ERROR:
		 * If claim "role" not present → returns null
		 *
		 * ❗ This may break authorization logic
		 *
		 * ✅ FIX:
		 * Always ensure role added during token generation
		 */

		return getClaims(token).get("role", String.class);
	}

	public boolean validateToken(String token, String username) {

		try {

			String tokenUsername = extractUsername(token);

			/*
			 * 🔴 POSSIBLE ISSUE:
			 * username mismatch due to case sensitivity
			 *
			 * ✅ FIX (OPTIONAL):
			 * tokenUsername.equalsIgnoreCase(username)
			 */

			return tokenUsername.equals(username) && !isTokenExpired(token);
		}
		catch (Exception ex) {

			/*
			 * 🔴 IMPORTANT:
			 * Any JWT error (expired, signature, malformed)
			 * will come here.
			 *
			 * ❗ Currently silently returning false
			 *
			 * ✅ BETTER PRACTICE:
			 * log error (ex.getMessage()) for debugging
			 */

			return false;
		}
	}

	private boolean isTokenExpired(String token) {

		/*
		 * 🔴 POSSIBLE ERROR:
		 * Expired token still passed to parsing → exception risk
		 *
		 * ✅ FIX:
		 * Always validate signature BEFORE expiration check
		 */

		return getClaims(token).getExpiration().before(new Date());
	}

	private Claims getClaims(String token) {

		/*
		 * 🔴 CRITICAL ISSUE (MOST COMMON ERROR SOURCE):
		 * If JWT library version mismatch →
		 * parseSignedClaims() may fail at runtime
		 *
		 * ❗ Also fails if:
		 * - token is null
		 * - token is corrupted
		 *
		 * ✅ FIX (GLOBAL):
		 * Handle this inside JwtFilter with try-catch
		 */

		return Jwts.parser()
				.verifyWith(secretKey)
				.build()
				.parseSignedClaims(token)
				.getPayload();
	}

}