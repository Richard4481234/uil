//Raghav - 2019 UIL A Packet - Solution
import java.io.File;
import java.util.Scanner;

public class Raghav{
    public static void main(String[] args) throws Exception{
       Scanner inp = new Scanner(new File("raghav.dat"));
        for (int i = 1; i <= 50; i++) {
            int num = inp.nextInt();
            if(i%2 == 0)
                num*= 2;
            else
                num +=7;
            if(i%3 == 0)
                num *=5;
            if(i% 5 == 0)
                num -=11;
            if(i % 7 == 0)
                num *=num;
            if(i%10 == 0)
                num /=10;
            if(i % 11== 0)
                num = (int)(Math.sqrt(num));
            System.out.println(num);
        }
    }
}
