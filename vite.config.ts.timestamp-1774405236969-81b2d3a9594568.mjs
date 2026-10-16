// vite.config.ts
import react from "file:///D:/VDCD-Projects/cms-react-antd/node_modules/@vitejs/plugin-react/dist/index.mjs";
import { defineConfig } from "file:///D:/VDCD-Projects/cms-react-antd/node_modules/vite/dist/node/index.js";
import svgr from "file:///D:/VDCD-Projects/cms-react-antd/node_modules/vite-plugin-svgr/dist/index.js";
import eslint from "file:///D:/VDCD-Projects/cms-react-antd/node_modules/vite-plugin-eslint/dist/index.mjs";
import sassPlugin from "file:///D:/VDCD-Projects/cms-react-antd/node_modules/vite-plugin-sass/index.js";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    eslint(),
    sassPlugin(),
    svgr({
      svgrOptions: {
        // svgr options
      }
    })
  ],
  resolve: {
    alias: [{
      find: "src/",
      replacement: "/src/"
    }]
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJEOlxcXFxWRENELVByb2plY3RzXFxcXGNtcy1yZWFjdC1hbnRkXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJEOlxcXFxWRENELVByb2plY3RzXFxcXGNtcy1yZWFjdC1hbnRkXFxcXHZpdGUuY29uZmlnLnRzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9EOi9WRENELVByb2plY3RzL2Ntcy1yZWFjdC1hbnRkL3ZpdGUuY29uZmlnLnRzXCI7aW1wb3J0IHJlYWN0IGZyb20gJ0B2aXRlanMvcGx1Z2luLXJlYWN0J1xyXG5pbXBvcnQgeyBkZWZpbmVDb25maWcgfSBmcm9tICd2aXRlJ1xyXG5pbXBvcnQgc3ZnciBmcm9tICd2aXRlLXBsdWdpbi1zdmdyJ1xyXG5pbXBvcnQgZXNsaW50IGZyb20gJ3ZpdGUtcGx1Z2luLWVzbGludCdcclxuaW1wb3J0IHNhc3NQbHVnaW4gZnJvbSAndml0ZS1wbHVnaW4tc2FzcydcclxuXHJcbi8vIGh0dHBzOi8vdml0ZWpzLmRldi9jb25maWcvXHJcbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZyh7XHJcbiAgcGx1Z2luczogW1xyXG4gICAgcmVhY3QoKSxcclxuICAgIGVzbGludCgpLFxyXG4gICAgc2Fzc1BsdWdpbigpLFxyXG4gICAgc3Zncih7XHJcbiAgICAgIHN2Z3JPcHRpb25zOiB7XHJcbiAgICAgICAgLy8gc3ZnciBvcHRpb25zXHJcbiAgICAgIH1cclxuICAgIH0pXHJcbiAgXSxcclxuICByZXNvbHZlOiB7XHJcbiAgICBhbGlhczogW3tcclxuICAgICAgZmluZDogJ3NyYy8nLFxyXG4gICAgICByZXBsYWNlbWVudDogJy9zcmMvJ1xyXG4gICAgfV1cclxuICB9XHJcbn0pXHJcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBcVIsT0FBTyxXQUFXO0FBQ3ZTLFNBQVMsb0JBQW9CO0FBQzdCLE9BQU8sVUFBVTtBQUNqQixPQUFPLFlBQVk7QUFDbkIsT0FBTyxnQkFBZ0I7QUFHdkIsSUFBTyxzQkFBUSxhQUFhO0FBQUEsRUFDMUIsU0FBUztBQUFBLElBQ1AsTUFBTTtBQUFBLElBQ04sT0FBTztBQUFBLElBQ1AsV0FBVztBQUFBLElBQ1gsS0FBSztBQUFBLE1BQ0gsYUFBYTtBQUFBO0FBQUEsTUFFYjtBQUFBLElBQ0YsQ0FBQztBQUFBLEVBQ0g7QUFBQSxFQUNBLFNBQVM7QUFBQSxJQUNQLE9BQU8sQ0FBQztBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLElBQ2YsQ0FBQztBQUFBLEVBQ0g7QUFDRixDQUFDOyIsCiAgIm5hbWVzIjogW10KfQo=
