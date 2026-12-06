//UIL State 2019 - Sample Solution
import java.io.File;
import java.util.Scanner;

public class Sean {

    static String mat[][];

    public static void solve(int r, int c, int spot) {
        try {
            if (mat[r][c].contains("X")) {
                return;
            }
            if (mat[r][c].contains(" ")) {
                mat[r][c] = spot + "";
            }
            int loc = Integer.parseInt(mat[r][c]); 
            if (spot > loc) {
                return;
            }
            mat[r][c] = spot + "";
            solve(r + 1, c - 1, spot + 1);
            solve(r + 1, c, spot + 1);
            solve(r + 1, c + 1, spot + 1);
            solve(r - 1, c - 1, spot + 1);
            solve(r - 1, c, spot + 1);
            solve(r - 1, c + 1, spot + 1);
            solve(r, c + 1, spot + 1);
            solve(r, c - 1, spot + 1);
        } catch (Exception E) {
            //was not an integer return
        }
    }

    public static void display() {
        for (int i = 0; i < mat.length; i++) {
            for (int j = 0; j < mat[i].length; j++) {
                try {
                    int disp = Integer.parseInt(mat[i][j]);
                    System.out.print(disp % 10);
                } catch (Exception st) {
                    System.out.print(mat[i][j]);
                }
            }
            System.out.println("");
        }
    }

    public static void main(String[] args) throws Exception {
        Scanner file = new Scanner(new File("sean.dat"));
        int columns = file.nextInt();
        mat = new String[columns][columns];
        file.nextLine();
        for (int i = 0; i < columns; i++) {
            
            mat[i] = file.nextLine().split("");
        }
        while(file.hasNextInt())
        {        
            solve(file.nextInt(), file.nextInt(), 0);
        }
        
        display();
    }

}