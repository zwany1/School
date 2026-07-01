export class Utils {
  static randRange(a, b) {
    return a + Math.random() * (b - a)
  }

  static clamp(x, a, b) {
    return Math.max(a, Math.min(b, x))
  }

  // Create a terrain-aware sampler (y = height at x,z)
  // Expects an object with getHeight(x,z) method (e.g., GrassGenerator)
  static makeHeightSampler(heightField, { yOffset = 0 } = {}) {
    return (x, z) => (heightField?.getHeight ? heightField.getHeight(x, z) : 0) + yOffset
  }

  // Create a mesh that follows terrain by updating each vertex y from a sampler.
  // Geometry should be in XZ plane (PlaneGeometry rotated -PI/2) or any geometry with position attribute.
  static conformGeometryToHeight(geometry, sampleY) {
    const pos = geometry.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      const y = sampleY(x, z)
      pos.setY(i, y)
    }
    pos.needsUpdate = true
    geometry.computeVertexNormals()
  }

  // Conform a mesh by sampling in its local XZ and mapping to world.
  // Useful for road segments placed away from origin.
  static conformMeshToHeight(mesh, sampleYWorld) {
    const geo = mesh.geometry
    const pos = geo.attributes.position
    const v = { x: 0, y: 0, z: 0 }

    for (let i = 0; i < pos.count; i++) {
      v.x = pos.getX(i)
      v.z = pos.getZ(i)

      // Convert local vertex to world XZ (ignoring rotation assumptions is risky).
      // We handle the common case here: meshes are rotated -PI/2 about X (PlaneGeometry),
      // so their local X/Z align with world X/Z after transform.
      const worldX = mesh.position.x + v.x
      const worldZ = mesh.position.z + v.z
      const worldY = sampleYWorld(worldX, worldZ)

      pos.setY(i, worldY - mesh.position.y)
    }

    pos.needsUpdate = true
    geo.computeVertexNormals()
  }
}
