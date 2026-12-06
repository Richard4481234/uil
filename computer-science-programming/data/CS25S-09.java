/*
 * UIL Computer Science 2025
 * State Packet Solution
 */

import java.io.File;
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Mitchell {
    public static void main(String[] args) throws Throwable {
        new Mitchell().run();
    }

    public void run() throws Throwable {
        Scanner kb = new Scanner(new File("mitchell.dat"));

        int N = kb.nextInt();

        while(N-->0) {
            int F = kb.nextInt(), Q = kb.nextInt(); kb.nextLine();

            Folder [] folders = new Folder[F];

            for(int times = 0; times < F; times++) {
                String [] s = kb.nextLine().trim().split(", ");

                int id = Integer.parseInt(s[0].split(": ")[1]);
                String type = s[1].split(": ")[1];
                String name = s[2].split(": ")[1];
                int pId = Integer.parseInt(s[s.length - 1].split(": ")[1]);

                if(s.length == 4) { // directory
                    folders[id] = new Folder(id, type, name, pId);
                    if(pId != -1) {
                        folders[pId].addChild(id);
                    }
                } else { // file
                    int size = Integer.parseInt(s[3].split(": ")[1]);
                    folders[id] = new Folder(id, type, name, size, pId);
                    if(pId != -1) {
                        folders[pId].addChild(id);
                    }
                }
            }
            dfs(0, folders);

            while(Q-->0) {
                int id = kb.nextInt();

                System.out.println(folders[id].size);
            }
        }
    }

    public int dfs(int id, Folder[] folders) {
        if(folders[id].type.equals("file")) {
            return folders[id].size;
        }
        int totalSize = 0;

        Folder f = folders[id];

        for(int i = 0; i < f.childrenIds.size(); i++) {
            totalSize += dfs(f.childrenIds.get(i), folders);
        }
        f.size = totalSize;
        return totalSize;
    }
}
class Folder {
    int id;
    String type;
    String name;
    int size;
    int parentId;
    List<Integer> childrenIds;

    public Folder(int id, String type, String name, int size, int parentId) {
        this.id = id;
        this.type = type;
        this.name = name;
        this.size = size;
        this.parentId = parentId;
        this.childrenIds = new ArrayList<>();
    }
    public Folder(int id, String type, String name, int parentId) {
        this.id = id;
        this.type = type;
        this.name = name;
        this.parentId = parentId;
        this.childrenIds = new ArrayList<>();
    }

    public void addChild(int id) {
        childrenIds.add(id);
    }
}
