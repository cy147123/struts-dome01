package com.example.web;

import com.example.entity.CulturalWork;
import com.example.service.CulturalWorkService;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.math.BigDecimal;
import java.sql.SQLException;

@WebServlet("/work/add")
public class WorkAddServlet extends HttpServlet {
    private final CulturalWorkService service = new CulturalWorkService();

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        req.setCharacterEncoding("UTF-8");
        try {
            CulturalWork w = new CulturalWork();
            w.setTitle(req.getParameter("title"));
            w.setCategory(req.getParameter("category"));
            w.setArtisan(req.getParameter("artisan"));
            w.setPrice(new BigDecimal(req.getParameter("price")));
            w.setStock(Integer.valueOf(req.getParameter("stock")));
            service.add(w);
            resp.sendRedirect(req.getContextPath() + "/work/list");
        } catch (IllegalArgumentException | SQLException e) {
            req.setAttribute("error", "保存失败：" + e.getMessage());
            req.getRequestDispatcher("/add.jsp").forward(req, resp);
        }
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws IOException {
        resp.sendRedirect(req.getContextPath() + "/add.jsp");
    }
}
