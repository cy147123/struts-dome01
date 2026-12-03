package com.example.web;

import com.example.service.CulturalWorkService;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;

@WebServlet("/work/list")
public class WorkListServlet extends HttpServlet {
    private final CulturalWorkService service = new CulturalWorkService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        resp.setContentType("text/html;charset=UTF-8");
        req.setCharacterEncoding("UTF-8");
        try {
            req.setAttribute("works", service.listAll());
            req.getRequestDispatcher("/list.jsp").forward(req, resp);
        } catch (Exception e) {
            req.setAttribute("error", "查询失败：" + e.getMessage());
            req.getRequestDispatcher("/error.jsp").forward(req, resp);
        }
    }
}
