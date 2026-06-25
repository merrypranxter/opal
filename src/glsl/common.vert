#version 300 es
// Fullscreen-triangle vertex shader.
// main.js draws gl.TRIANGLES with 3 vertices and NO buffers — we generate the
// clip-space positions from gl_VertexID, which covers the screen with a single
// oversized triangle (cheaper than a quad, no seam down the diagonal).

precision highp float;

out vec2 v_uv;   // 0..1 across the screen, origin bottom-left

void main() {
    // 0 -> (-1,-1), 1 -> (3,-1), 2 -> (-1,3)
    vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
    v_uv = p;                       // 0..2, but the visible region is 0..1
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
