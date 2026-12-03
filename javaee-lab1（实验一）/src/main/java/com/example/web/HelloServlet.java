package com.example.web;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.logging.Logger;

@WebServlet(name = "hello", urlPatterns = "/hello", loadOnStartup = 1)
public class HelloServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;
    private static final Logger LOG = Logger.getLogger(HelloServlet.class.getName());

    @Override
    public void init() throws ServletException {
        super.init();
        LOG.info("[lifecycle] init   : " + getServletName() + " 初始化完成");
    }

    @Override
    protected void service(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        LOG.info("[lifecycle] service: " + req.getMethod() + " " + req.getRequestURI());
        super.service(req, resp);
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        req.setCharacterEncoding("UTF-8");
        resp.setCharacterEncoding("UTF-8");
        resp.setContentType("text/html;charset=UTF-8");

        String name = req.getParameter("name");
        if (name == null || name.trim().isEmpty()) {
            name = "同学";
        }
        String now = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss").format(new Date());

        PrintWriter out = resp.getWriter();
        out.println("<!DOCTYPE html>");
        out.println("<html lang=\"zh-CN\"><head><meta charset=\"UTF-8\">");
        out.println("<title>实验一 /hello</title></head><body>");
        out.println("<h2>Hello, " + escape(name) + "</h2>");
        out.println("<p>当前服务器时间：" + now + "</p>");
        out.println("<p>容器信息：" + getServletContext().getServerInfo() + "</p>");
        out.println("<p>编码设置：request=UTF-8，response=UTF-8</p>");
        out.println("</body></html>");
    }

    private String escape(String value) {
        return value.replace("&", "&amp;")
                    .replace("<", "&lt;")
                    .replace(">", "&gt;")
                    .replace("\"", "&quot;");
    }

    @Override
    public void destroy() {
        LOG.info("[lifecycle] destroy: " + getServletName() + " 销毁");
        super.destroy();
    }
}
