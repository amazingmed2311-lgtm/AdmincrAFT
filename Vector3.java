/**
 * Simple 3D vector class for positions and directions
 */
public class Vector3 {
    public float x, y, z;
    
    public Vector3(float x, float y, float z) {
        this.x = x;
        this.y = y;
        this.z = z;
    }
    
    public Vector3 add(Vector3 other) {
        return new Vector3(x + other.x, y + other.y, z + other.z);
    }
    
    public Vector3 subtract(Vector3 other) {
        return new Vector3(x - other.x, y - other.y, z - other.z);
    }
    
    public Vector3 multiply(float scalar) {
        return new Vector3(x * scalar, y * scalar, z * scalar);
    }
    
    public float length() {
        return (float)Math.sqrt(x * x + y * y + z * z);
    }
    
    public Vector3 normalize() {
        float len = length();
        if (len > 0) {
            return new Vector3(x / len, y / len, z / len);
        }
        return new Vector3(0, 0, 0);
    }
    
    public float dot(Vector3 other) {
        return x * other.x + y * other.y + z * other.z;
    }
    
    public Vector3 cross(Vector3 other) {
        return new Vector3(
            y * other.z - z * other.y,
            z * other.x - x * other.z,
            x * other.y - y * other.x
        );
    }
    
    @Override
    public boolean equals(Object obj) {
        if (!(obj instanceof Vector3)) return false;
        Vector3 other = (Vector3)obj;
        return (int)x == (int)other.x && 
               (int)y == (int)other.y && 
               (int)z == (int)other.z;
    }
    
    @Override
    public int hashCode() {
        return ((int)x * 73856093) ^ ((int)y * 19349663) ^ ((int)z * 83492791);
    }
    
    @Override
    public String toString() {
        return "Vector3(" + x + ", " + y + ", " + z + ")";
    }
}
