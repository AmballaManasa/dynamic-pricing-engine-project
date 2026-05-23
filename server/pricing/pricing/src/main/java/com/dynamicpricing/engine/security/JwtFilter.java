package com.dynamicpricing.engine.security;

import java.io.IOException;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtFilter extends OncePerRequestFilter {

	private final JwtUtil jwtUtil;
	private final CustomUserDetailsService userDetailsService;

	public JwtFilter(JwtUtil jwtUtil, CustomUserDetailsService userDetailsService) {
		this.jwtUtil = jwtUtil;
		this.userDetailsService = userDetailsService;
	}

	@Override
	protected void doFilterInternal(
			HttpServletRequest request,
			HttpServletResponse response,
			FilterChain filterChain) throws ServletException, IOException {

		String authHeader = request.getHeader("Authorization");

		if (authHeader == null || !authHeader.startsWith("Bearer ")) {
			filterChain.doFilter(request, response);
			return;
			// 🔴 FIX: No token present → allow request to continue
		}

		String token = authHeader.substring(7);

		// 🔴 FIX (MAIN ISSUE AREA):
		// If token is invalid or corrupted → this line throws SignatureException
		// This is your CURRENT ERROR POINT
		String username = null;
		try {
			username = jwtUtil.extractUsername(token);
		} catch (Exception e) {
			// Log or ignore invalid token and let down-stream security reject if endpoint is protected.
		}

		if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
			try {
				UserDetails userDetails = userDetailsService.loadUserByUsername(username);

				// 🔴 FIX:
				// If JWT secret mismatch or old token → validateToken fails → 403
				if (jwtUtil.validateToken(token, userDetails.getUsername())) {

					UsernamePasswordAuthenticationToken authentication =
							new UsernamePasswordAuthenticationToken(
									userDetails,
									null,
									userDetails.getAuthorities());

					authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

					SecurityContextHolder.getContext().setAuthentication(authentication);

					// 🔴 FIX: authentication set only if token is valid
				}
			} catch (org.springframework.security.core.userdetails.UsernameNotFoundException e) {
				// User not found in database, allow request to continue unauthenticated
			}
		}

		filterChain.doFilter(request, response);
	}
}