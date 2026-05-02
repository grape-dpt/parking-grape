package com.parking.listener;

import com.parking.util.DBUtil;

import javax.servlet.ServletContextEvent;
import javax.servlet.ServletContextListener;

public class AppContextListener implements ServletContextListener {
    @Override
    public void contextInitialized(ServletContextEvent sce) {
        DBUtil.configure(sce.getServletContext());
    }
}
